import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildDtrRecords,
  buildStandardDtrRecord,
  parseDtrOverride,
  summarizeDtrRecords,
} from '../src/utils/dtrRecords.js';

const scan = (id, localTime, scanType, approvalStatus = 'approved', remarks = null) => ({
  id,
  intern_id: 7,
  scan_time: `2026-08-27T${localTime}+08:00`,
  scan_type: scanType,
  approval_status: approvalStatus,
  remarks,
});

test('a saved manual 08:00–17:00 correction is complete even when the real time-in QR was after 17:00', () => {
  const entries = [
    { id: 777, scan_type: 'time_in', scan_time: '2026-10-29T09:14:13.783Z',
      original_scan_time: '2026-10-29T09:14:13.783Z', actual_scan_time: '2026-10-28T23:59:18Z',
      recorded_scan_time: '2026-10-29T00:00:00Z', adjustment_mode: 'manual', approval_status: 'approved' },
    { id: 786, scan_type: 'time_out', scan_time: '2026-10-29T09:00:00Z', actual_scan_time: null,
      original_scan_time: null, recorded_scan_time: '2026-10-29T09:00:00Z', approval_status: 'approved' },
  ];
  const originals = structuredClone(entries);
  const [record] = buildDtrRecords(entries);
  assert.equal(record.time_in, '08:00');
  assert.equal(record.time_out, '17:00');
  assert.equal(record.is_complete, true);
  assert.equal(record.approval_status, 'approved');
  assert.equal(record.approved_minutes, 480);
  assert.deepEqual(entries, originals);
});

test('manual official corrections pair existing QR scans whose original clocks are reversed', () => {
  const [record] = buildDtrRecords([
    { ...scan(1, '17:14:00', 'time_in'), actual_scan_time: '2026-08-27T17:14:00+08:00',
      recorded_scan_time: '2026-08-27T08:00:00+08:00', adjustment_mode: 'manual' },
    { ...scan(2, '17:00:00', 'time_out'), actual_scan_time: '2026-08-27T17:00:00+08:00',
      recorded_scan_time: '2026-08-27T17:00:00+08:00' },
  ]);
  assert.equal(record.is_complete, true);
  assert.equal(record.time_out, '17:00');
  assert.equal(record.approved_minutes, 480);
});

test('automatic policy times alone do not turn reversed original scans into a complete day', () => {
  const [record] = buildDtrRecords([
    { ...scan(1, '17:14:00', 'time_in'), actual_scan_time: '2026-08-27T17:14:00+08:00',
      recorded_scan_time: '2026-08-27T08:00:00+08:00', adjustment_mode: 'automatic' },
    { ...scan(2, '17:00:00', 'time_out'), actual_scan_time: '2026-08-27T17:00:00+08:00',
      recorded_scan_time: '2026-08-27T17:00:00+08:00', adjustment_mode: 'automatic' },
  ]);
  assert.equal(record.is_complete, false);
  assert.equal(record.approved_minutes, 0);
});

test('a two-scan afternoon day produces one complete approved DTR record', () => {
  const [record] = buildDtrRecords([
    scan(1, '15:03:00', 'time_in'),
    scan(2, '16:05:00', 'time_out'),
  ]);

  assert.equal(record.date, '2026-08-27');
  assert.equal(record.time_in, '15:03');
  assert.equal(record.time_out, '16:05');
  assert.equal(record.total_minutes, 62);
  assert.equal(record.worked_minutes, 62);
  assert.equal(record.approved_minutes, 62);
  assert.equal(record.approval_status, 'approved');
  assert.equal(record.is_complete, true);
});

test('an ordinary 08:00 to 18:00 scan pair caps credit at 17:00', () => {
  const record = buildStandardDtrRecord('2026-08-27', [
    scan(1, '08:00:00', 'time_in'),
    scan(2, '18:00:00', 'time_out'),
  ]);

  assert.equal(record.time_out, '17:00');
  assert.equal(record.actual_time_out, '18:00');
  assert.equal(record.total_minutes, 480);
  assert.equal(record.total_hours, 8);
});

test('early arrival and late departure both use regular workday boundaries', () => {
  const record = buildStandardDtrRecord('2026-08-27', [
    scan(1, '07:10:00', 'time_in'),
    scan(2, '18:30:00', 'time_out'),
  ]);

  assert.equal(record.time_in, '08:00');
  assert.equal(record.time_out, '17:00');
  assert.equal(record.total_minutes, 480);
  assert.equal(record.total_hours, 8);
});

test('DTR output and totals use recorded times while audit times keep the original scans', () => {
  const entries = [
    { ...scan(1, '07:30:12', 'time_in'), actual_scan_time: '2026-08-27T07:30:12+08:00', recorded_scan_time: '2026-08-27T08:00:00+08:00' },
    { ...scan(2, '18:00:25', 'time_out'), actual_scan_time: '2026-08-27T18:00:25+08:00', recorded_scan_time: '2026-08-27T17:00:00+08:00' },
  ];
  const originals = structuredClone(entries);
  const [record] = buildDtrRecords(entries);
  assert.equal(record.time_in, '08:00');
  assert.equal(record.am_time_in, '08:00');
  assert.equal(record.time_out, '17:00');
  assert.equal(record.pm_time_out, '17:00');
  assert.equal(record.actual_time_in, '07:30:12');
  assert.equal(record.actual_time_out, '18:00:25');
  assert.equal(record.approved_minutes, 480);
  assert.deepEqual(entries, originals);
});

test('seconds on late arrivals and early departures survive DTR aggregation', () => {
  const [record] = buildDtrRecords([scan(1, '08:00:01', 'time_in'), scan(2, '16:59:59', 'time_out')]);
  assert.equal(record.time_in, '08:00:01');
  assert.equal(record.time_out, '16:59:59');
  assert.equal(record.total_minutes, 479);
});

test('explicit custom or manually recorded times remain authoritative', () => {
  const [record] = buildDtrRecords([
    { ...scan(1, '08:20:00', 'time_in'), recorded_scan_time: '2026-08-27T08:30:00+08:00' },
    { ...scan(2, '19:00:00', 'time_out'), recorded_scan_time: '2026-08-27T18:30:00+08:00' },
  ]);
  assert.equal(record.time_in, '08:30');
  assert.equal(record.time_out, '18:30');
  assert.equal(record.total_minutes, 540);
});

test('two scans before 08:00 remain a complete pair with zero credited minutes', () => {
  const [record] = buildDtrRecords([scan(1, '07:30:00', 'time_in'), scan(2, '07:45:00', 'time_out')]);
  assert.equal(record.time_in, '08:00');
  assert.equal(record.time_out, '07:45');
  assert.equal(record.is_complete, true);
  assert.equal(record.total_minutes, 0);
});

test('a date-corrected early pair groups by its edited date and pairs by original scans', () => {
  const [record] = buildDtrRecords([
    { ...scan(1, '08:00:00', 'time_in'), actual_scan_time: '2026-08-26T07:30:00+08:00', recorded_scan_time: '2026-08-27T08:00:00+08:00' },
    { ...scan(2, '07:45:00', 'time_out'), actual_scan_time: '2026-08-26T07:45:00+08:00', recorded_scan_time: '2026-08-27T07:45:00+08:00' },
  ]);
  assert.equal(record.date, '2026-08-27');
  assert.equal(record.time_out, '07:45');
  assert.equal(record.is_complete, true);
  assert.equal(record.total_minutes, 0);
});

for (const [direction, actualIn, actualOut] of [
  ['backward', '2026-08-28T08:00:00+08:00', null],
  ['forward', null, '2026-08-26T17:00:00+08:00'],
]) {
  test(`a date correction ${direction} preserves a mixed real/manual scan pair`, () => {
    const [record] = buildDtrRecords([
      { ...scan(1, '08:00:00', 'time_in'), actual_scan_time: actualIn, recorded_scan_time: '2026-08-27T08:00:00+08:00' },
      { ...scan(2, '17:00:00', 'time_out'), actual_scan_time: actualOut, recorded_scan_time: '2026-08-27T17:00:00+08:00' },
    ]);
    assert.equal(record.date, '2026-08-27');
    assert.equal(record.time_in, '08:00');
    assert.equal(record.time_out, '17:00');
    assert.equal(record.approved_minutes, 480);
  });
}

test('an approved time-in without a time-out remains incomplete and uncredited', () => {
  const record = buildStandardDtrRecord('2026-08-27', [scan(1, '08:36:00', 'time_in')]);

  assert.equal(record.time_in, '08:36');
  assert.equal(record.time_out, null);
  assert.equal(record.total_minutes, 0);
  assert.equal(record.approved_minutes, 0);
  assert.equal(record.approval_status, 'pending');
  assert.equal(record.is_complete, false);
});

test('both scans must be approved before worked time becomes rendered time', () => {
  const record = buildStandardDtrRecord('2026-08-27', [
    scan(1, '08:00:00', 'time_in', 'approved'),
    scan(2, '17:00:00', 'time_out', 'pending'),
  ]);

  assert.equal(record.worked_minutes, 480);
  assert.equal(record.approved_minutes, 0);
  assert.equal(record.approval_status, 'pending');
});

test('override parsing preserves colon-delimited remarks and legacy suspension rows', () => {
  assert.deepEqual(parseDtrOverride('OVERRIDE:HOURS:6.5:System issue: approved'), {
    type: 'HOURS',
    hours: 6.5,
    remarks: 'System issue: approved',
  });
  assert.deepEqual(parseDtrOverride('OVERRIDE:SUSPENDED:Typhoon'), {
    type: 'SUSPENDED',
    hours: 0,
    remarks: 'Typhoon',
  });
});

test('manual override credit stays separate from raw worked time', () => {
  const records = buildDtrRecords([
    scan(1, '08:30:00', 'time_in'),
    scan(2, '12:00:00', 'time_out'),
    scan(3, '08:00:00', 'time_in', 'approved', 'OVERRIDE:HOURS:6:Authorized correction'),
  ]);
  const [record] = records;
  const summary = summarizeDtrRecords(records);

  assert.equal(record.worked_minutes, 210);
  assert.equal(record.total_minutes, 360);
  assert.equal(record.approved_minutes, 360);
  assert.equal(record.override_type, 'hours');
  assert.equal(summary.worked_minutes, 210);
  assert.equal(summary.approved_minutes, 360);
});

test('excused retains its fixed eight-hour credit and suspended remains zero', () => {
  const excused = buildDtrRecords([
    scan(1, '08:00:00', 'time_in', 'approved', 'OVERRIDE:EXCUSED:8:Official activity'),
  ])[0];
  const suspended = buildDtrRecords([
    scan(2, '08:00:00', 'time_in', 'approved', 'OVERRIDE:SUSPENDED:0:Typhoon'),
  ])[0];

  assert.equal(excused.total_minutes, 480);
  assert.equal(excused.worked_minutes, 0);
  assert.equal(excused.approved_minutes, 480);
  assert.equal(suspended.total_minutes, 0);
  assert.equal(suspended.approved_minutes, 0);
});

test('absent and holiday overrides set zero credit and do not increment days present', () => {
  const parsedAbsent = parseDtrOverride('OVERRIDE:ABSENT:0:Sick leave');
  assert.deepEqual(parsedAbsent, {
    type: 'ABSENT',
    hours: 0,
    remarks: 'Sick leave',
  });

  const parsedHoliday = parseDtrOverride('OVERRIDE:HOLIDAY:0:National Heroes Day');
  assert.deepEqual(parsedHoliday, {
    type: 'HOLIDAY',
    hours: 0,
    remarks: 'National Heroes Day',
  });

  const records = buildDtrRecords([
    { ...scan(1, '08:00:00', 'time_in', 'approved', 'OVERRIDE:ABSENT:0:Sick leave'), scan_time: '2026-08-25T08:00:00+08:00' },
    { ...scan(2, '08:00:00', 'time_in', 'approved', 'OVERRIDE:HOLIDAY:0:Special Non-Working Holiday'), scan_time: '2026-08-26T08:00:00+08:00' },
  ]);
  const [holidayRec, absentRec] = records;

  assert.equal(absentRec.override_type, 'absent');
  assert.equal(absentRec.total_minutes, 0);
  assert.equal(absentRec.approved_minutes, 0);
  assert.equal(absentRec.remarks, 'Sick leave');

  assert.equal(holidayRec.override_type, 'holiday');
  assert.equal(holidayRec.total_minutes, 0);
  assert.equal(holidayRec.approved_minutes, 0);
  assert.equal(holidayRec.remarks, 'Special Non-Working Holiday');

  const summary = summarizeDtrRecords(records);
  assert.equal(summary.days_present, 0);
  assert.equal(summary.approved_minutes, 0);
});

test('school face to face / class override sets zero credit and does not increment days present', () => {
  const parsedSchool = parseDtrOverride('OVERRIDE:SCHOOL:0:University Face-to-Face Class');
  assert.deepEqual(parsedSchool, {
    type: 'SCHOOL',
    hours: 0,
    remarks: 'University Face-to-Face Class',
  });

  const records = buildDtrRecords([
    { ...scan(1, '08:00:00', 'time_in', 'approved', 'OVERRIDE:SCHOOL:0:University Face-to-Face Class'), scan_time: '2026-08-27T08:00:00+08:00' },
  ]);
  const [schoolRec] = records;

  assert.equal(schoolRec.override_type, 'school');
  assert.equal(schoolRec.total_minutes, 0);
  assert.equal(schoolRec.approved_minutes, 0);
  assert.equal(schoolRec.remarks, 'University Face-to-Face Class');

  const summary = summarizeDtrRecords(records);
  assert.equal(summary.days_present, 0);
  assert.equal(summary.approved_minutes, 0);
});

test('school override synonyms (school_class, school_f2f, f2f) normalize to SCHOOL', () => {
  const parsedSynonym1 = parseDtrOverride('OVERRIDE:SCHOOL_CLASS:0:Midterm Exam');
  assert.deepEqual(parsedSynonym1, {
    type: 'SCHOOL',
    hours: 0,
    remarks: 'Midterm Exam',
  });

  const parsedSynonym2 = parseDtrOverride('OVERRIDE:SCHOOL-F2F:0:Lab Class');
  assert.deepEqual(parsedSynonym2, {
    type: 'SCHOOL',
    hours: 0,
    remarks: 'Lab Class',
  });
});

test('08:30 to 16:30 excludes lunch and renders seven hours', () => {
  const [record] = buildDtrRecords([
    scan(1, '08:30:00', 'time_in'),
    scan(2, '16:30:00', 'time_out'),
  ]);

  assert.equal(record.time_in, '08:30');
  assert.equal(record.time_out, '16:30');
  assert.equal(record.total_minutes, 420);
  assert.equal(record.total_hours, 7);
  assert.equal(record.worked_minutes, 420);
  assert.equal(record.is_complete, true);
});

test('a scan between 12:00 PM and 12:59 PM normalizes to 1:00 PM in DTR records and calculation', () => {
  // Morning arrival, lunch departure
  const [morningRec] = buildDtrRecords([
    scan(1, '08:00:00', 'time_in'),
    scan(2, '12:30:00', 'time_out'),
  ]);
  assert.equal(morningRec.time_in, '08:00');
  assert.equal(morningRec.time_out, '13:00');
  assert.equal(morningRec.actual_time_out, '12:30');
  assert.equal(morningRec.total_minutes, 240);
  assert.equal(morningRec.total_hours, 4);

  // Lunch arrival, afternoon departure
  const [afternoonRec] = buildDtrRecords([
    scan(3, '12:15:00', 'time_in'),
    scan(4, '17:00:00', 'time_out'),
  ]);
  assert.equal(afternoonRec.time_in, '13:00');
  assert.equal(afternoonRec.actual_time_in, '12:15');
  assert.equal(afternoonRec.time_out, '17:00');
  assert.equal(afternoonRec.total_minutes, 240);
  assert.equal(afternoonRec.total_hours, 4);
});

test('scans entirely inside 12:00-12:59 PM lunch interval render zero hours', () => {
  const [record] = buildDtrRecords([
    scan(1, '12:10:00', 'time_in'),
    scan(2, '12:50:00', 'time_out'),
  ]);
  assert.equal(record.time_in, '13:00');
  assert.equal(record.time_out, '13:00');
  assert.equal(record.total_minutes, 0);
  assert.equal(record.total_hours, 0);
});

test('all configured holiday labels take priority over scans and other overrides in Manila time', () => {
  const logs = [
    { ...scan(1, '00:00:00', 'time_in'), scan_time: '2026-08-26T16:00:00Z' },
    scan(2, '17:00:00', 'time_out'),
    scan(3, '08:00:00', 'time_in', 'approved', 'OVERRIDE:HOURS:8:Manual credit'),
  ];
  for (const title of ['Regular Holiday', 'Special Non-Working Holiday', 'Special Working Holiday',
    'National Holiday', 'City Holiday', 'Provincial Holiday', 'Government-Declared Holiday', 'New Classification']) {
    const holidayEvents = [{ event_date: '2026-08-27', event_type: 'holiday', title, holiday_division_id: 3 }];
    const [record] = buildDtrRecords(logs, { holidayEvents, divisionId: 3 });
    assert.equal(record.holiday_name, title);
    assert.deepEqual([record.time_in_id, record.time_out_id], [1, 2]);
    assert.deepEqual([record.total_minutes, record.worked_minutes, record.approved_minutes, record.total_hours], [0, 0, 0, 0]);
    assert.equal(summarizeDtrRecords([record]).approved_minutes, 0);
    assert.equal(buildDtrRecords(logs, { holidayEvents, divisionId: 4 })[0].total_minutes, 480);
    assert.equal(buildDtrRecords(logs, { holidayEvents: [{ ...holidayEvents[0], event_type: 'memo' }], divisionId: 3 })[0].total_minutes, 480);
    assert.equal(buildDtrRecords(logs)[0].total_minutes, 480);
  }
});

test('unscanned holidays appear in a requested period and incomplete scans remain visible', () => {
  const holidayEvents = [{ event_date: '2026-08-27', event_type: 'holiday', title: 'Program Holiday' }];
  const options = { holidayEvents, startDate: '2026-08-27', endDateExclusive: '2026-08-28' };
  const [empty] = buildDtrRecords([], options);
  assert.equal(empty.holiday_name, 'Program Holiday');
  assert.equal(empty.total_minutes, 0);
  const [partial] = buildDtrRecords([scan(1, '08:30:00', 'time_in')], options);
  assert.equal(partial.time_in, '08:30');
  assert.equal(partial.is_complete, false);
  assert.equal(partial.total_minutes, 0);
});

test('legacy positive holiday overrides have zero credit and preserve scan evidence', () => {
  const [record] = buildDtrRecords([
    scan(1, '08:00:00', 'time_in'),
    scan(2, '17:00:00', 'time_out'),
    scan(3, '08:00:00', 'time_in', 'approved', 'OVERRIDE:HOLIDAY:8:Legacy Holiday'),
  ]);
  assert.equal(record.holiday_name, 'Legacy Holiday');
  assert.equal(record.override_hours, 0);
  assert.equal(record.time_in_id, 1);
  assert.equal(record.time_out_id, 2);
  const summary = summarizeDtrRecords([record]);
  assert.equal(summary.approved_minutes, 0);
  assert.equal(summary.days_present, 0);
  assert.equal(summary.approved_days_present, 0);
});

test('approved_days_present strictly matches approved credited attendance across scans and overrides', () => {
  const incompleteScan = buildStandardDtrRecord('2026-08-24', [
    { ...scan(1, '08:00:00', 'time_in', 'approved'), scan_time: '2026-08-24T08:00:00+08:00' },
  ]);
  const pendingPair = buildStandardDtrRecord('2026-08-25', [
    { ...scan(2, '08:00:00', 'time_in', 'approved'), scan_time: '2026-08-25T08:00:00+08:00' },
    { ...scan(3, '17:00:00', 'time_out', 'pending'), scan_time: '2026-08-25T17:00:00+08:00' },
  ]);
  const approvedPair = buildStandardDtrRecord('2026-08-26', [
    { ...scan(4, '08:00:00', 'time_in', 'approved'), scan_time: '2026-08-26T08:00:00+08:00' },
    { ...scan(5, '17:00:00', 'time_out', 'approved'), scan_time: '2026-08-26T17:00:00+08:00' },
  ]);
  const [excusedOverride] = buildDtrRecords([
    { ...scan(6, '08:00:00', 'time_in', 'approved', 'OVERRIDE:EXCUSED:8:Official duty'), scan_time: '2026-08-27T08:00:00+08:00' },
  ]);
  const [absentOverride] = buildDtrRecords([
    { ...scan(7, '08:00:00', 'time_in', 'approved', 'OVERRIDE:ABSENT:0:Sick'), scan_time: '2026-08-28T08:00:00+08:00' },
  ]);
  const [suspendedOverride] = buildDtrRecords([
    { ...scan(8, '08:00:00', 'time_in', 'approved', 'OVERRIDE:SUSPENDED:0:Weather'), scan_time: '2026-08-29T08:00:00+08:00' },
  ]);
  const [zeroSchoolOverride] = buildDtrRecords([
    { ...scan(9, '08:00:00', 'time_in', 'approved', 'OVERRIDE:SCHOOL:0:Class'), scan_time: '2026-08-30T08:00:00+08:00' },
  ]);
  const [creditedSchoolOverride] = buildDtrRecords([
    { ...scan(10, '08:00:00', 'time_in', 'approved', 'OVERRIDE:SCHOOL:4:School event'), scan_time: '2026-09-01T08:00:00+08:00' },
  ]);

  assert.equal(summarizeDtrRecords([incompleteScan]).approved_days_present, 0);
  assert.equal(summarizeDtrRecords([pendingPair]).approved_days_present, 0);
  assert.equal(summarizeDtrRecords([approvedPair]).approved_days_present, 1);
  assert.equal(summarizeDtrRecords([excusedOverride]).approved_days_present, 1);
  assert.equal(summarizeDtrRecords([absentOverride, suspendedOverride, zeroSchoolOverride]).approved_days_present, 0);
  assert.equal(summarizeDtrRecords([creditedSchoolOverride]).approved_days_present, 1);

  const combined = summarizeDtrRecords([
    incompleteScan,
    pendingPair,
    approvedPair,
    excusedOverride,
    absentOverride,
    suspendedOverride,
    zeroSchoolOverride,
    creditedSchoolOverride,
  ]);
  assert.equal(combined.approved_days_present, 3);
  assert.equal(combined.approved_minutes, 1200);
});
