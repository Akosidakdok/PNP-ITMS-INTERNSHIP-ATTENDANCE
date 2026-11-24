"""
build_drawio.py
Generates the comprehensive P-IDTMS_System_Flowcharts.drawio file
containing 14 distinct, fully-connected, standards-compliant flowcharts
for the Philippine National Police - ITMS Internship Database Tracking Management System.
"""

import xml.etree.ElementTree as ET
import os

def create_flowchart_xml():
    mxfile = ET.Element('mxfile', {
        'host': 'app.diagrams.net',
        'modified': '2026-11-24T16:00:00.000Z',
        'agent': 'P-IDTMS Technical Documentation Specialist',
        'version': '21.0.0',
        'type': 'device'
    })

    flowcharts = [
        ("01_overall_system", "01. Overall System Architecture & Workflow", get_overall_system_cells),
        ("02_auth_login", "02. Login and Authentication Process", get_auth_login_cells),
        ("03_rbac_matrix", "03. Role-Based Access Control (RBAC)", get_rbac_cells),
        ("04_qr_scan", "04. QR Code Scanning & Token Validation", get_qr_scan_cells),
        ("05_face_recognition", "05. Facial Recognition & Liveness", get_face_cells),
        ("06_time_calc", "06. Attendance Time Calculation & Lunch", get_time_calc_cells),
        ("07_special_schedules", "07. Controlled Attendance Schedules", get_special_schedules_cells),
        ("08_dtr_management", "08. Daily Time Record (DTR) Recording", get_dtr_cells),
        ("09_superadmin_dtr_edit", "09. Superadmin DTR Editing & Overrides", get_dtr_edit_cells),
        ("10_audit_trail", "10. DTR Edit History & Scan Audit Trail", get_audit_trail_cells),
        ("11_report_generation", "11. Attendance & Compliance Reports", get_reports_cells),
        ("12_intern_workflow", "12. Intern End-to-End User Workflow", get_intern_workflow_cells),
        ("13_admin_workflow", "13. Admin Management Workflow", get_admin_workflow_cells),
        ("14_superadmin_workflow", "14. Superadmin System Control Workflow", get_superadmin_workflow_cells),
    ]

    for diag_id, name, cell_func in flowcharts:
        diagram = ET.SubElement(mxfile, 'diagram', {'id': diag_id, 'name': name})
        graph_model = ET.SubElement(diagram, 'mxGraphModel', {
            'dx': '1422', 'dy': '850', 'grid': '1', 'gridSize': '10',
            'guides': '1', 'tooltips': '1', 'connect': '1', 'arrows': '1',
            'fold': '1', 'page': '1', 'pageScale': '1',
            'pageWidth': '1600', 'pageHeight': '1100', 'math': '0', 'shadow': '0'
        })
        root = ET.SubElement(graph_model, 'root')
        ET.SubElement(root, 'mxCell', {'id': '0'})
        ET.SubElement(root, 'mxCell', {'id': '1', 'parent': '0'})
        cell_func(root)

    return mxfile

# Helpers for node generation
def add_header(root, title, subtitle):
    # Banner box
    ET.SubElement(root, 'mxCell', {
        'id': 'hdr_bg', 'value': '', 'parent': '1',
        'style': 'rounded=1;whiteSpace=wrap;html=1;fillColor=#002855;strokeColor=#F59E0B;strokeWidth=2;arcSize=6;',
        'vertex': '1'
    })
    ET.SubElement(root, 'mxGeometry', {
        'x': '50', 'y': '30', 'width': '1500', 'height': '60', 'as': 'geometry'
    })
    ET.SubElement(root, 'mxCell', {
        'id': 'hdr_txt',
        'value': f'&lt;b style="font-size: 16px; color: #FFFFFF;"&gt;PHILIPPINE NATIONAL POLICE — INFORMATION TECHNOLOGY MANAGEMENT SERVICE&lt;/b&gt;&lt;br&gt;&lt;span style="font-size: 13px; color: #F59E0B;"&gt;{title}&lt;/span&gt; &lt;span style="font-size: 11px; color: #CBD5E1;"&gt;| {subtitle}&lt;/span&gt;',
        'parent': '1',
        'style': 'text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;rounded=0;',
        'vertex': '1'
    })
    ET.SubElement(root, 'mxGeometry', {
        'x': '60', 'y': '35', 'width': '1480', 'height': '50', 'as': 'geometry'
    })

def add_legend(root, x, y):
    ET.SubElement(root, 'mxCell', {
        'id': 'legend_bg', 'value': '', 'parent': '1',
        'style': 'rounded=1;whiteSpace=wrap;html=1;fillColor=#F8FAFC;strokeColor=#CBD5E1;strokeWidth=1;',
        'vertex': '1'
    })
    ET.SubElement(root, 'mxGeometry', {
        'x': str(x), 'y': str(y), 'width': '220', 'height': '180', 'as': 'geometry'
    })
    ET.SubElement(root, 'mxCell', {
        'id': 'legend_title',
        'value': '&lt;b style="font-size: 11px; color: #002855;"&gt;FLOWCHART LEGEND&lt;/b&gt;',
        'parent': '1',
        'style': 'text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;',
        'vertex': '1'
    })
    ET.SubElement(root, 'mxGeometry', {
        'x': str(x), 'y': str(y + 5), 'width': '220', 'height': '20', 'as': 'geometry'
    })

    # Items in legend
    items = [
        ('Oval: Start / Terminal End', 'ellipse;whiteSpace=wrap;html=1;fillColor=#002855;strokeColor=#F59E0B;fontColor=#FFFFFF;fontSize=9;', 30),
        ('Rectangle: System Process', 'rounded=1;whiteSpace=wrap;html=1;fillColor=#F1F5F9;strokeColor=#002855;fontColor=#002855;fontSize=9;', 60),
        ('Diamond: Decision Branch', 'rhombus;whiteSpace=wrap;html=1;fillColor=#FEF3C7;strokeColor=#D97706;fontColor=#78350F;fontSize=9;', 90),
        ('Parallelogram: Input/Output', 'shape=parallelogram;perimeter=parallelogramPerimeter;whiteSpace=wrap;html=1;fixedSize=1;fillColor=#E0F2FE;strokeColor=#0284C7;fontColor=#0369A1;fontSize=9;', 120),
        ('Cylinder: Database Storage', 'shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;size=10;fillColor=#DCFCE7;strokeColor=#16A34A;fontColor=#14532D;fontSize=9;', 150),
    ]
    for lbl, style, y_off in items:
        sym_id = f'leg_sym_{y_off}'
        txt_id = f'leg_txt_{y_off}'
        ET.SubElement(root, 'mxCell', {
            'id': sym_id, 'value': '', 'parent': '1',
            'style': style, 'vertex': '1'
        })
        ET.SubElement(root, 'mxGeometry', {
            'x': str(x + 10), 'y': str(y + y_off), 'width': '28', 'height': '20', 'as': 'geometry'
        })
        ET.SubElement(root, 'mxCell', {
            'id': txt_id, 'value': lbl, 'parent': '1',
            'style': 'text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;fontSize=9;fontColor=#334155;',
            'vertex': '1'
        })
        ET.SubElement(root, 'mxGeometry', {
            'x': str(x + 45), 'y': str(y + y_off), 'width': '170', 'height': '20', 'as': 'geometry'
        })

def add_node(root, node_id, label, x, y, w, h, node_type="process"):
    styles = {
        "start": "ellipse;whiteSpace=wrap;html=1;fillColor=#002855;strokeColor=#F59E0B;strokeWidth=2;fontColor=#FFFFFF;fontStyle=1;fontSize=11;",
        "end": "ellipse;whiteSpace=wrap;html=1;fillColor=#002855;strokeColor=#F59E0B;strokeWidth=2;fontColor=#FFFFFF;fontStyle=1;fontSize=11;",
        "process": "rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#002855;strokeWidth=1.5;fontColor=#0F172A;fontSize=11;arcSize=8;",
        "decision": "rhombus;whiteSpace=wrap;html=1;fillColor=#FEF3C7;strokeColor=#D97706;strokeWidth=1.5;fontColor=#78350F;fontStyle=1;fontSize=10;",
        "io": "shape=parallelogram;perimeter=parallelogramPerimeter;whiteSpace=wrap;html=1;fixedSize=1;fillColor=#E0F2FE;strokeColor=#0284C7;strokeWidth=1.5;fontColor=#0369A1;fontSize=11;",
        "db": "shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;size=12;fillColor=#DCFCE7;strokeColor=#16A34A;strokeWidth=1.5;fontColor=#14532D;fontStyle=1;fontSize=10;",
        "error": "ellipse;whiteSpace=wrap;html=1;fillColor=#FEE2E2;strokeColor=#DC2626;strokeWidth=1.5;fontColor=#991B1B;fontStyle=1;fontSize=10;",
        "subsystem": "rounded=1;whiteSpace=wrap;html=1;fillColor=#1E3A8A;strokeColor=#3B82F6;strokeWidth=1.5;fontColor=#FFFFFF;fontStyle=1;fontSize=11;",
    }
    style = styles.get(node_type, styles["process"])
    ET.SubElement(root, 'mxCell', {
        'id': node_id, 'value': label, 'parent': '1',
        'style': style, 'vertex': '1'
    })
    ET.SubElement(root, 'mxGeometry', {
        'x': str(x), 'y': str(y), 'width': str(w), 'height': str(h), 'as': 'geometry'
    })

def add_edge(root, edge_id, source_id, target_id, label=""):
    ET.SubElement(root, 'mxCell', {
        'id': edge_id, 'value': label, 'parent': '1',
        'source': source_id, 'target': target_id,
        'style': 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#002855;strokeWidth=1.5;fontSize=10;fontColor=#002855;labelBackgroundColor=#FFFFFF;',
        'edge': '1'
    })
    ET.SubElement(root, 'mxGeometry', {'relative': '1', 'as': 'geometry'})

# 1. Overall System Architecture
def get_overall_system_cells(root):
    add_header(root, "01. OVERALL SYSTEM ARCHITECTURE & DATA FLOW", "High-Level End-to-End Enterprise Operations")
    add_legend(root, 1320, 110)

    # Column 1: Client Layer
    add_node(root, "c1", "START: User Access Portal<br>(Web / PWA Client)", 100, 130, 200, 50, "start")
    add_node(root, "c2", "Client Requests Route<br>(HTTP/HTTPS)", 100, 210, 200, 50, "io")
    add_node(root, "c3", "Authentication Guard<br>& Session Verification", 100, 290, 200, 50, "decision")
    add_node(root, "c4_login", "Redirect to Login Page<br>(/login)", 100, 380, 200, 45, "process")
    add_node(root, "c4_auth", "User Role Determination<br>(Intern, Supervisor, Admin, Superadmin)", 370, 290, 240, 50, "decision")

    # Column 2: Role Portals
    add_node(root, "p_intern", "INTERN PORTAL<br>• Dashboard & Hours<br>• Biometric QR Attendance<br>• DTR Monthly Sheet<br>• Clearances & Projects", 370, 400, 220, 90, "subsystem")
    add_node(root, "p_admin", "ADMIN PORTAL<br>• Trainee & Supervisor Mgmt<br>• Attendance Approval Queue<br>• Document Compliance Review<br>• Civil Service DTR Viewer", 370, 530, 220, 90, "subsystem")
    add_node(root, "p_super", "SUPERADMIN CONTROL<br>• Controlled Attendance Schedules<br>• Individual Policy Effectivity<br>• Immutable Audit Trail Logs<br>• System Security Overrides", 370, 660, 220, 90, "subsystem")

    # Column 3: Backend Services
    add_node(root, "b_api", "Express REST API Gateway<br>(Authentication, CORS, Rate Limit)", 680, 400, 240, 60, "process")
    add_node(root, "b_bio", "Face Verification Service<br>(TensorFlow.js Human v3.3.6)", 680, 490, 240, 50, "process")
    add_node(root, "b_dtr", "Attendance & DTR Engine<br>(2-Scan Rule & Lunch Normalization)", 680, 570, 240, 50, "process")
    add_node(root, "b_audit", "Audit & Security Service<br>(Scan Audit Trail & Locking)", 680, 650, 240, 50, "process")

    # Column 4: Persistence
    add_node(root, "db_auth", "Supabase Auth & Sessions<br>[accounts, account_sessions]", 1000, 380, 220, 50, "db")
    add_node(root, "db_att", "Attendance Logs & Records<br>[attendance_logs, records]", 1000, 470, 220, 50, "db")
    add_node(root, "db_audit", "Immutable Audit Store<br>[attendance_scan_audit, dtr_edit_history]", 1000, 560, 220, 60, "db")
    add_node(root, "db_files", "Supabase Storage<br>[documents, attendance_photos]", 1000, 660, 220, 50, "db")

    # Column 5: Reporting & Output
    add_node(root, "out_dtr", "Civil Service Form 48 DTR<br>(PDF, Print, CSV)", 1300, 450, 220, 50, "io")
    add_node(root, "out_rep", "Executive Compliance Reports<br>(Attendance, Evaluations)", 1300, 550, 220, 50, "io")
    add_node(root, "sys_end", "END: Verified Operations<br>& Audit Preservation", 1300, 660, 220, 50, "end")

    # Edges
    add_edge(root, "e1", "c1", "c2")
    add_edge(root, "e2", "c2", "c3")
    add_edge(root, "e3", "c3", "c4_login", "No Token")
    add_edge(root, "e4", "c3", "c4_auth", "Valid Token")
    add_edge(root, "e5", "c4_auth", "p_intern", "Intern")
    add_edge(root, "e6", "c4_auth", "p_admin", "Admin / Sup")
    add_edge(root, "e7", "c4_auth", "p_super", "Superadmin")

    add_edge(root, "e8", "p_intern", "b_api")
    add_edge(root, "e9", "p_admin", "b_api")
    add_edge(root, "e10", "p_super", "b_api")

    add_edge(root, "e11", "b_api", "b_bio")
    add_edge(root, "e12", "b_api", "b_dtr")
    add_edge(root, "e13", "b_api", "b_audit")

    add_edge(root, "e14", "b_api", "db_auth")
    add_edge(root, "e15", "b_bio", "db_att")
    add_edge(root, "e16", "b_dtr", "db_att")
    add_edge(root, "e17", "b_audit", "db_audit")
    add_edge(root, "e18", "b_api", "db_files")

    add_edge(root, "e19", "db_att", "out_dtr")
    add_edge(root, "e20", "db_audit", "out_rep")
    add_edge(root, "e21", "out_dtr", "sys_end")
    add_edge(root, "e22", "out_rep", "sys_end")

# 2. Login & Authentication Flowchart
def get_auth_login_cells(root):
    add_header(root, "02. LOGIN & AUTHENTICATION PROCESS", "Credential Verification, Token Lifecycle & Device Sessions")
    add_legend(root, 1320, 110)

    add_node(root, "l_start", "START: User opens /login", 150, 130, 220, 45, "start")
    add_node(root, "l_input", "Input Username & Password", 150, 205, 220, 45, "io")
    add_node(root, "l_chk_empty", "Are Fields Populated?", 150, 280, 220, 50, "decision")
    add_node(root, "l_err_empty", "Display Toast Alert:<br>'Please fill in all fields'", 450, 280, 220, 50, "process")
    add_node(root, "l_post", "Submit POST /api/auth/login<br>{username, password}", 150, 365, 220, 50, "io")
    add_node(root, "l_db_query", "Query accounts table<br>where username = input", 150, 450, 220, 45, "process")
    add_node(root, "l_chk_user", "Account Exists &<br>Status != Disabled?", 150, 525, 220, 50, "decision")
    add_node(root, "l_err_401", "Return HTTP 401:<br>'Invalid username or password'", 450, 525, 220, 50, "error")
    add_node(root, "l_pwd_chk", "Verify Password Hash<br>(bcrypt / Argon2 comparison)", 150, 610, 220, 45, "process")
    add_node(root, "l_chk_match", "Password Matches Hash?", 150, 685, 220, 50, "decision")
    add_node(root, "l_err_lock", "Increment Failed Counter<br>& Return HTTP 401", 450, 685, 220, 50, "error")

    add_node(root, "l_session", "Create 30-Day Device Session<br>Insert into account_sessions", 150, 770, 240, 50, "db")
    add_node(root, "l_jwt", "Generate Short-Lived JWT &<br>Rotating Refresh Token", 150, 850, 240, 45, "process")
    add_node(root, "l_store", "Store Auth Token in Client<br>Secure Storage / HttpOnly Cookie", 150, 925, 240, 45, "process")
    add_node(root, "l_role", "Evaluate User Role<br>(role attribute in token)", 480, 925, 200, 45, "decision")

    add_node(root, "r_intern", "Redirect to Intern Portal<br>(/intern or /intern/profile)", 780, 860, 220, 45, "process")
    add_node(root, "r_admin", "Redirect to Admin Dashboard<br>(/admin)", 780, 925, 220, 45, "process")
    add_node(root, "r_super", "Redirect to Superadmin Hub<br>(/admin/attendance-control)", 780, 990, 220, 45, "process")
    add_node(root, "l_end", "END: Authenticated Session Active", 1100, 925, 240, 45, "end")

    add_edge(root, "le1", "l_start", "l_input")
    add_edge(root, "le2", "l_input", "l_chk_empty")
    add_edge(root, "le3", "l_chk_empty", "l_err_empty", "Empty")
    add_edge(root, "le3b", "l_err_empty", "l_input")
    add_edge(root, "le4", "l_chk_empty", "l_post", "Valid")
    add_edge(root, "le5", "l_post", "l_db_query")
    add_edge(root, "le6", "l_db_query", "l_chk_user")
    add_edge(root, "le7", "l_chk_user", "l_err_401", "Not Found")
    add_edge(root, "le8", "l_chk_user", "l_pwd_chk", "Exists")
    add_edge(root, "le9", "l_pwd_chk", "l_chk_match")
    add_edge(root, "le10", "l_chk_match", "l_err_lock", "Mismatch")
    add_edge(root, "le11", "l_chk_match", "l_session", "Match")
    add_edge(root, "le12", "l_session", "l_jwt")
    add_edge(root, "le13", "l_jwt", "l_store")
    add_edge(root, "le14", "l_store", "l_role")
    add_edge(root, "le15", "l_role", "r_intern", "Intern")
    add_edge(root, "le16", "l_role", "r_admin", "Admin / Sup")
    add_edge(root, "le17", "l_role", "r_super", "Superadmin")
    add_edge(root, "le18", "r_intern", "l_end")
    add_edge(root, "le19", "r_admin", "l_end")
    add_edge(root, "le20", "r_super", "l_end")

# 3. RBAC Matrix Flowchart
def get_rbac_cells(root):
    add_header(root, "03. ROLE-BASED ACCESS CONTROL (RBAC) & ROUTE AUTHORIZATION", "Client Route Guards & Server Middleware Enforcement")
    add_legend(root, 1320, 110)

    add_node(root, "rb_start", "START: User Navigates to Route", 150, 130, 220, 45, "start")
    add_node(root, "rb_token", "Is Valid JWT Present in<br>Client Storage / Context?", 150, 210, 220, 50, "decision")
    add_node(root, "rb_unauth", "Redirect to /login<br>(Clear invalid session)", 450, 210, 200, 45, "process")
    add_node(root, "rb_decode", "Decode Token Payload<br>Extract User ID & Role", 150, 300, 220, 45, "process")
    add_node(root, "rb_route", "Evaluate Target Route Path", 150, 380, 220, 50, "decision")

    add_node(root, "rb_chk_intern", "Is Role == 'intern'?", 150, 470, 220, 50, "decision")
    add_node(root, "rb_intern_chk", "Target Path Starts with /admin?", 450, 470, 220, 50, "decision")
    add_node(root, "rb_intern_blk", "INTERCEPT & BLOCK:<br>Redirect back to /intern<br>(TC-BRW-017, EVID-012)", 750, 470, 220, 50, "error")

    add_node(root, "rb_chk_sup", "Is Role == 'supervisor'?", 150, 560, 220, 50, "decision")
    add_node(root, "rb_sup_chk", "Target Route Restricted<br>to Full Admin?", 450, 560, 220, 50, "decision")
    add_node(root, "rb_sup_blk", "Deny Non-Assigned Trainees<br>Filter by Supervisor Division", 750, 560, 220, 50, "process")

    add_node(root, "rb_chk_admin", "Is Role == 'admin'?", 150, 650, 220, 50, "decision")
    add_node(root, "rb_admin_chk", "Target Path ==<br>/admin/attendance-control?", 450, 650, 220, 50, "decision")
    add_node(root, "rb_admin_blk", "INTERCEPT & BLOCK:<br>Redirect back to /admin<br>(TC-BRW-021, EVID-015)", 750, 650, 220, 50, "error")

    add_node(root, "rb_allow", "ALLOW ROUTE RENDER<br>Grant Full Page Access", 450, 750, 220, 50, "process")
    add_node(root, "rb_srv_mw", "Server-Side Middleware Gate<br>(verifyToken, requireRole)", 450, 840, 220, 50, "process")
    add_node(root, "rb_end", "END: Authorized API & UI Access", 450, 930, 220, 45, "end")

    add_edge(root, "rbe1", "rb_start", "rb_token")
    add_edge(root, "rbe2", "rb_token", "rb_unauth", "No")
    add_edge(root, "rbe3", "rb_token", "rb_decode", "Yes")
    add_edge(root, "rbe4", "rb_decode", "rb_route")
    add_edge(root, "rbe5", "rb_route", "rb_chk_intern")
    add_edge(root, "rbe6", "rb_chk_intern", "rb_intern_chk", "Yes")
    add_edge(root, "rbe7", "rb_chk_intern", "rb_chk_sup", "No")
    add_edge(root, "rbe8", "rb_intern_chk", "rb_intern_blk", "Yes (Admin Route)")
    add_edge(root, "rbe9", "rb_intern_chk", "rb_allow", "No (Intern Route)")

    add_edge(root, "rbe10", "rb_chk_sup", "rb_sup_chk", "Yes")
    add_edge(root, "rbe11", "rb_chk_sup", "rb_chk_admin", "No")
    add_edge(root, "rbe12", "rb_sup_chk", "rb_sup_blk", "Restricted")
    add_edge(root, "rbe13", "rb_sup_chk", "rb_allow", "Permitted")

    add_edge(root, "rbe14", "rb_chk_admin", "rb_admin_chk", "Yes")
    add_edge(root, "rbe15", "rb_chk_admin", "rb_allow", "No (Superadmin)")
    add_edge(root, "rbe16", "rb_admin_chk", "rb_admin_blk", "Yes (Superadmin Only)")
    add_edge(root, "rbe17", "rb_admin_chk", "rb_allow", "No (Standard Admin)")

    add_edge(root, "rbe18", "rb_allow", "rb_srv_mw")
    add_edge(root, "rbe19", "rb_srv_mw", "rb_end")

# 4. QR Code Scanning & Token Validation
def get_qr_scan_cells(root):
    add_header(root, "04. QR CODE ATTENDANCE SCANNING & TOKEN VALIDATION", "Camera Hardware Lifecycle, Token Verification & Cooldown Guard")
    add_legend(root, 1320, 110)

    add_node(root, "qr_start", "START: Intern opens /intern/scan", 150, 130, 220, 45, "start")
    add_node(root, "qr_status", "GET /api/attendance/next-scan<br>Query today's scan logs", 150, 205, 220, 45, "process")
    add_node(root, "qr_chk_limit", "Already Timed Out Today?<br>(scanCount >= 2 or hasTimedOut)", 150, 280, 220, 50, "decision")
    add_node(root, "qr_dis_complete", "Display Message:<br>'All scans completed for today'<br>Disable Scanner Controls", 450, 280, 240, 50, "error")

    add_node(root, "qr_cam_btn", "User Clicks 'Start Camera'<br>(uid=8_63 in DevTools)", 150, 365, 220, 45, "process")
    add_node(root, "qr_cam_perm", "Request Camera Permission<br>navigator.mediaDevices.getUserMedia", 150, 440, 240, 45, "io")
    add_node(root, "qr_chk_perm", "Permission Granted &<br>Hardware Connected?", 150, 515, 220, 50, "decision")
    add_node(root, "qr_err_perm", "Handle Exception Cleanly:<br>'Camera access denied or unavail'", 450, 515, 240, 50, "error")

    add_node(root, "qr_stream_on", "Initialize html5-qrcode<br>Render Active Viewfinder Reticle", 150, 600, 240, 45, "process")
    add_node(root, "qr_user_scan", "Intern Scans Office QR Code<br>(e.g. PNP-ITMS-32b0...)", 150, 675, 240, 45, "io")
    add_node(root, "qr_api_chk", "Validate Token against qr_codes<br>Check is_active=true & expires_at > now", 150, 755, 250, 50, "db")
    add_node(root, "qr_chk_token", "Is QR Code Valid & Active?", 150, 840, 220, 50, "decision")
    add_node(root, "qr_err_token", "Return Error:<br>'Invalid or expired QR code'", 450, 840, 220, 50, "error")

    add_node(root, "qr_cooldown", "Check 10-Second Cooldown Guard<br>(scan_time > now - 10s)", 150, 925, 240, 50, "decision")
    add_node(root, "qr_err_cool", "Reject: 'Please wait a few seconds<br>before scanning again'", 450, 925, 240, 50, "error")
    add_node(root, "qr_pass_bio", "PROCEED TO BIOMETRIC VERIFICATION<br>(Trigger Camera Capture for Face ID)", 150, 1010, 260, 50, "process")
    add_node(root, "qr_end", "END: QR Step Successfully Validated", 480, 1010, 240, 50, "end")

    add_edge(root, "qre1", "qr_start", "qr_status")
    add_edge(root, "qre2", "qr_status", "qr_chk_limit")
    add_edge(root, "qre3", "qr_chk_limit", "qr_dis_complete", "Yes")
    add_edge(root, "qre4", "qr_chk_limit", "qr_cam_btn", "No")
    add_edge(root, "qre5", "qr_cam_btn", "qr_cam_perm")
    add_edge(root, "qre6", "qr_cam_perm", "qr_chk_perm")
    add_edge(root, "qre7", "qr_chk_perm", "qr_err_perm", "Denied / No Cam")
    add_edge(root, "qre8", "qr_chk_perm", "qr_stream_on", "Granted")
    add_edge(root, "qre9", "qr_stream_on", "qr_user_scan")
    add_edge(root, "qre10", "qr_user_scan", "qr_api_chk")
    add_edge(root, "qre11", "qr_api_chk", "qr_chk_token")
    add_edge(root, "qre12", "qr_chk_token", "qr_err_token", "Invalid")
    add_edge(root, "qre13", "qr_chk_token", "qr_cooldown", "Valid")
    add_edge(root, "qre14", "qr_cooldown", "qr_err_cool", "Within 10s")
    add_edge(root, "qre15", "qr_cooldown", "qr_pass_bio", "Pass (> 10s)")
    add_edge(root, "qre16", "qr_pass_bio", "qr_end")

# 5. Facial Recognition & Liveness Flowchart
def get_face_cells(root):
    add_header(root, "05. BIOMETRIC FACIAL RECOGNITION & LIVENESS VERIFICATION", "TensorFlow.js Human v3.3.6 Model Execution & Multi-Sample Matching")
    add_legend(root, 1320, 110)

    add_node(root, "f_start", "START: Camera Frame Capture", 150, 130, 220, 45, "start")
    add_node(root, "f_human_init", "Load Neural Models (@vladmandic/human)<br>BlazeFace, FaceMesh, FaceRes, Antispoof", 150, 205, 250, 50, "process")
    add_node(root, "f_detect", "Detect Face Geometry & Bounding Box<br>(result.face[0] exists?)", 150, 290, 250, 50, "decision")
    add_node(root, "f_err_noface", "Prompt User:<br>'No face detected in camera frame'", 470, 290, 230, 50, "error")

    add_node(root, "f_pose", "Check Head Pose Angle<br>(pitch & yaw <= 0.52 rad / ~30 deg)", 150, 375, 250, 50, "decision")
    add_node(root, "f_err_pose", "Prompt: 'Look straight at camera'<br>(Pose exceeds angular threshold)", 470, 375, 230, 50, "error")

    add_node(root, "f_live", "Execute Antispoof Liveness Models<br>(sample.real >= 0.18 & live >= 0.12)", 150, 460, 250, 50, "decision")
    add_node(root, "f_err_live", "Reject: 'Liveness check failed'<br>(Lighting low / potential spoof)", 470, 460, 230, 50, "error")

    add_node(root, "f_embed", "Generate 1024-d Normalized FaceRes Embedding", 150, 545, 250, 45, "process")
    add_node(root, "f_fetch_reg", "Fetch Registered Face Descriptors<br>from accounts / attendance_profiles", 150, 620, 250, 45, "db")
    add_node(root, "f_chk_enrolled", "Has User Enrolled Face Profile?", 150, 695, 250, 50, "decision")
    add_node(root, "f_err_enrolled", "Return 400: FACE_NOT_REGISTERED<br>Direct user to Profile Setup (EVID-004)", 470, 695, 240, 50, "error")

    add_node(root, "f_compare", "Compute Cosine Similarity Across All Enrolled Samples<br>maxSimilarity = max(cosSim); avgSimilarity = mean(cosSim)", 150, 780, 280, 50, "process")
    add_node(root, "f_threshold", "Verification Formula Evaluation:<br>maxSim >= 0.58 AND avgSim >= 0.55?", 150, 865, 280, 55, "decision")
    add_node(root, "f_err_mismatch", "Reject: FACE_MISMATCH (HTTP 400)<br>Display Similarity Score & Retry", 490, 865, 240, 55, "error")

    add_node(root, "f_verified", "FACE IDENTITY VERIFIED (Score >= 0.58)<br>Compress & Encrypt Verification Selfie Photo", 150, 955, 280, 50, "process")
    add_node(root, "f_end", "END: Biometric Validation Successful", 150, 1035, 280, 45, "end")

    add_edge(root, "fe1", "f_start", "f_human_init")
    add_edge(root, "fe2", "f_human_init", "f_detect")
    add_edge(root, "fe3", "f_detect", "f_err_noface", "No")
    add_edge(root, "fe4", "f_detect", "f_pose", "Yes")
    add_edge(root, "fe5", "f_pose", "f_err_pose", "Out of Bounds")
    add_edge(root, "fe6", "f_pose", "f_live", "Valid Angle")
    add_edge(root, "fe7", "f_live", "f_err_live", "Spoof / Dark")
    add_edge(root, "fe8", "f_live", "f_embed", "Live Human")
    add_edge(root, "fe9", "f_embed", "f_fetch_reg")
    add_edge(root, "fe10", "f_fetch_reg", "f_chk_enrolled")
    add_edge(root, "fe11", "f_chk_enrolled", "f_err_enrolled", "No Profile")
    add_edge(root, "fe12", "f_chk_enrolled", "f_compare", "Enrolled")
    add_edge(root, "fe13", "f_compare", "f_threshold")
    add_edge(root, "fe14", "f_threshold", "f_err_mismatch", "Fail")
    add_edge(root, "fe15", "f_threshold", "f_verified", "Match Confirmed")
    add_edge(root, "fe16", "f_verified", "f_end")

# 6. Time Calculation & Lunch Flowchart
def get_time_calc_cells(root):
    add_header(root, "06. ATTENDANCE TIME CALCULATION & LUNCH NORMALIZATION", "Two-Scan Business Rules, Lunch Deductions & Workday Boundaries")
    add_legend(root, 1320, 110)

    add_node(root, "t_start", "START: Biometric Scan Validated", 150, 130, 220, 45, "start")
    add_node(root, "t_actual", "Capture Physical UTC Instant:<br>actual_scan_time = now().toISOString()", 150, 205, 250, 45, "process")
    add_node(root, "t_query_today", "Fetch Today's Non-Override Attendance Logs<br>(filtered between PHT day bounds start and end)", 150, 280, 250, 50, "db")
    add_node(root, "t_count", "Determine Scan Order & Type:<br>Count = 0 -> Time In; Count = 1 -> Time Out", 150, 365, 250, 50, "process")

    add_node(root, "t_chk_lunch", "Scan Occurs Between<br>12:00 PM and 12:59:59 PM PHT?", 150, 450, 250, 50, "decision")
    add_node(root, "t_lunch_norm", "Normalize Recorded Scan Time:<br>Clamp clock to 13:00:00 (1:00 PM)", 470, 450, 240, 50, "process")

    add_node(root, "t_chk_bounds", "Is Scan Type == 'time_in'?", 150, 540, 250, 50, "decision")
    add_node(root, "t_bound_in", "Regular Morning Arrival:<br>Clamp: max(timestamp, 08:00:00 PHT)", 470, 540, 240, 50, "process")
    add_node(root, "t_bound_out", "Regular Afternoon Departure:<br>Clamp: min(timestamp, 17:00:00 PHT)", 150, 630, 250, 50, "process")

    add_node(root, "t_chk_complete", "Are Both Time-In & Time-Out Present?", 150, 715, 250, 50, "decision")
    add_node(root, "t_calc_hours", "Compute Rendered Work Minutes:<br>total_ms = (timeOut - timeIn) - lunchOverlap<br>(60 min lunch deducted if spanning 12:00-13:00)", 150, 805, 280, 65, "process")
    add_node(root, "t_single_scan", "Single Scan Recorded:<br>Rendered Hours = 0.00 (Pending Completion)", 470, 715, 240, 50, "process")

    add_node(root, "t_sync_rec", "Upsert into attendance_records<br>& attendance_logs with status='approved'", 150, 910, 280, 50, "db")
    add_node(root, "t_end", "END: DTR Clock & Hours Synchronized", 150, 995, 280, 45, "end")

    add_edge(root, "te1", "t_start", "t_actual")
    add_edge(root, "te2", "t_actual", "t_query_today")
    add_edge(root, "te3", "t_query_today", "t_count")
    add_edge(root, "te4", "t_count", "t_chk_lunch")
    add_edge(root, "te5", "t_chk_lunch", "t_lunch_norm", "Yes (12:00-12:59)")
    add_edge(root, "te6", "t_chk_lunch", "t_chk_bounds", "No")
    add_edge(root, "te7", "t_lunch_norm", "t_chk_bounds")
    add_edge(root, "te8", "t_chk_bounds", "t_bound_in", "Time In")
    add_edge(root, "te9", "t_chk_bounds", "t_bound_out", "Time Out")
    add_edge(root, "te10", "t_bound_in", "t_chk_complete")
    add_edge(root, "te11", "t_bound_out", "t_chk_complete")
    add_edge(root, "te12", "t_chk_complete", "t_calc_hours", "Both Present")
    add_edge(root, "te13", "t_chk_complete", "t_single_scan", "1 Scan Only")
    add_edge(root, "te14", "t_single_scan", "t_sync_rec")
    add_edge(root, "te15", "t_calc_hours", "t_sync_rec")
    add_edge(root, "te16", "t_sync_rec", "t_end")

# 7. Controlled Attendance Schedules
def get_special_schedules_cells(root):
    add_header(root, "07. SPECIAL FIXED & CONTROLLED ATTENDANCE SCHEDULES", "Superadmin Attendance Profile Assignment & Policy Snapshots")
    add_legend(root, 1320, 110)

    add_node(root, "s_start", "START: Superadmin accesses Attendance Control", 150, 130, 260, 45, "start")
    add_node(root, "s_select", "Select Target Trainee Account<br>(account_id from directory)", 150, 205, 260, 45, "io")
    add_node(root, "s_mode", "Select Schedule Assignment Mode", 150, 280, 260, 50, "decision")

    add_node(root, "s_custom", "CUSTOM INDIVIDUAL SCHEDULE<br>• Define Time In (e.g. 08:00)<br>• Define Time Out (e.g. 17:00)<br>• Select Duration (Today / Days / Range / Ongoing)", 470, 240, 260, 80, "process")
    add_node(root, "s_shared", "SHARED TEMPLATE SCHEDULE<br>• Select existing attendance_profile<br>(e.g. Standard 8AM-5PM, Flexible ITSD)", 470, 340, 260, 70, "process")
    add_node(root, "s_none", "RESET TO DEFAULT SCHEDULE<br>Remove custom attendance profile assignment", 470, 430, 260, 60, "process")

    add_node(root, "s_save", "Submit Schedule Assignment Payload<br>POST /api/attendance-control/assign-profile", 150, 520, 260, 50, "io")
    add_node(root, "s_upsert", "Upsert into attendance_profiles &<br>account_attendance_profiles tables", 150, 605, 260, 50, "db")
    add_node(root, "s_trigger", "Trigger protect_controlled_scan Active:<br>Snapshot Policy Metadata in JSONB", 150, 690, 260, 50, "process")

    add_node(root, "s_scan_event", "Trainee Scans QR on Effective Date", 150, 775, 260, 45, "process")
    add_node(root, "s_match_date", "Scan Date within Policy Bounds<br>[effStartDate .. effEndDate]?", 150, 850, 260, 50, "decision")
    add_node(root, "s_apply_pol", "AUTOMATIC POLICY APPLIED:<br>Credit approved policy hours<br>Set superadmin_controlled=true", 150, 940, 260, 55, "process")
    add_node(root, "s_normal_scan", "Standard Hardware Clocks Retained<br>(Unadjusted Regular Policy)", 470, 850, 240, 50, "process")

    add_node(root, "s_audit", "Write Event to attendance_scan_audit<br>(Immutable record of policy execution)", 150, 1030, 260, 50, "db")
    add_node(root, "s_end", "END: Controlled Schedule Enforced", 470, 1030, 240, 50, "end")

    add_edge(root, "se1", "s_start", "s_select")
    add_edge(root, "se2", "s_select", "s_mode")
    add_edge(root, "se3", "s_mode", "s_custom", "Custom")
    add_edge(root, "se4", "s_mode", "s_shared", "Shared")
    add_edge(root, "se5", "s_mode", "s_none", "None")
    add_edge(root, "se6", "s_custom", "s_save")
    add_edge(root, "se7", "s_shared", "s_save")
    add_edge(root, "se8", "s_none", "s_save")
    add_edge(root, "se9", "s_save", "s_upsert")
    add_edge(root, "se10", "s_upsert", "s_trigger")
    add_edge(root, "se11", "s_trigger", "s_scan_event")
    add_edge(root, "se12", "s_scan_event", "s_match_date")
    add_edge(root, "se13", "s_match_date", "s_apply_pol", "In Range")
    add_edge(root, "se14", "s_match_date", "s_normal_scan", "Outside Range")
    add_edge(root, "se15", "s_apply_pol", "s_audit")
    add_edge(root, "se16", "s_normal_scan", "s_end")
    add_edge(root, "se17", "s_audit", "s_end")

# 8. DTR Management Flowchart
def get_dtr_cells(root):
    add_header(root, "08. DAILY TIME RECORD (DTR) RECORDING & MANAGEMENT", "Civil Service Form 48 Compilation, Holiday Deductions & Official Export")
    add_legend(root, 1320, 110)

    add_node(root, "d_start", "START: User / Admin Opens DTR Viewer", 150, 130, 240, 45, "start")
    add_node(root, "d_filter", "Select Intern & Target Month/Year<br>(e.g. November 2026)", 150, 205, 240, 45, "io")
    add_node(root, "d_query", "Query attendance_records, attendance_logs,<br>& calendar_events for month", 150, 280, 250, 50, "db")

    add_node(root, "d_loop", "Iterate Day 1 to Day N of Month", 150, 365, 240, 45, "process")
    add_node(root, "d_chk_hol", "Is Date Declared Holiday or<br>Official Suspension Event?", 150, 440, 240, 50, "decision")
    add_node(root, "d_set_hol", "Populate Holiday Name in Sheet<br>(Regular, Special Non-Working, ASEAN)", 450, 440, 240, 50, "process")

    add_node(root, "d_chk_override", "Does Day Contain Admin Override?<br>(SUSPENDED, EXCUSED, SCHOOL, ABSENT)", 150, 525, 250, 50, "decision")
    add_node(root, "d_set_override", "Apply Credited Override Hours<br>& Display Specific Remarks", 450, 525, 240, 50, "process")

    add_node(root, "d_pair_scans", "Pair Morning Time In & Afternoon Time Out<br>Calculate Credited Hours Excluding Lunch", 150, 610, 250, 50, "process")
    add_node(root, "d_sum", "Accumulate Total Approved Trainee Hours<br>Compare against Required Quota (e.g. 485 hrs)", 150, 695, 250, 50, "process")

    add_node(root, "d_render", "Render Civil Service Form 48 Sheet<br>30-Day Grid with Official Headers", 150, 780, 250, 50, "io")
    add_node(root, "d_export", "User Triggers Export Action<br>(Print / Download PDF / Download PNG)", 150, 865, 250, 50, "decision")

    add_node(root, "d_trans", "TEMPORARY EXPORT TRANSFORMATION:<br>• Timing-status headers -> 'Signature'<br>• Overall status header -> 'Supervisor Signature'<br>• Status cells blanked for manual wet signatures", 450, 865, 260, 75, "process")
    add_node(root, "d_pdf", "Generate High-DPI Vector A4 PDF<br>(Civil Service Commission Compliance)", 150, 975, 250, 50, "io")
    add_node(root, "d_end", "END: DTR Successfully Issued & Archived", 450, 975, 240, 50, "end")

    add_edge(root, "de1", "d_start", "d_filter")
    add_edge(root, "de2", "d_filter", "d_query")
    add_edge(root, "de3", "d_query", "d_loop")
    add_edge(root, "de4", "d_loop", "d_chk_hol")
    add_edge(root, "de5", "d_chk_hol", "d_set_hol", "Holiday")
    add_edge(root, "de6", "d_chk_hol", "d_chk_override", "Normal Day")
    add_edge(root, "de7", "d_set_hol", "d_chk_override")
    add_edge(root, "de8", "d_chk_override", "d_set_override", "Override Present")
    add_edge(root, "de9", "d_chk_override", "d_pair_scans", "Regular Scan")
    add_edge(root, "de10", "d_set_override", "d_sum")
    add_edge(root, "de11", "d_pair_scans", "d_sum")
    add_edge(root, "de12", "d_sum", "d_render")
    add_edge(root, "de13", "d_render", "d_export")
    add_edge(root, "de14", "d_export", "d_trans", "Export Triggered")
    add_edge(root, "de15", "d_trans", "d_pdf")
    add_edge(root, "de16", "d_export", "d_end", "On-Screen View")
    add_edge(root, "de17", "d_pdf", "d_end")

# 9. Superadmin DTR Editing Flowchart
def get_dtr_edit_cells(root):
    add_header(root, "09. SUPERADMIN DTR EDITING & TIME ADJUSTMENT", "Audited Corrections, Reason Validation & Forensic Evidence Preservation")
    add_legend(root, 1320, 110)

    add_node(root, "e_start", "START: Admin / Superadmin Opens DTR Row Edit Modal", 150, 130, 260, 45, "start")
    add_node(root, "e_input", "Input Correction Parameters:<br>New Date, Time In, Time Out, Status, Modification Reason", 150, 205, 260, 50, "io")
    add_node(root, "e_chk_reason", "Is Modification Reason Provided<br>& Non-Empty (length > 0)?", 150, 290, 260, 50, "decision")
    add_node(root, "e_err_reason", "Validation Error (HTTP 400):<br>'A modification reason is strictly required before saving'", 460, 290, 250, 50, "error")

    add_node(root, "e_auth_chk", "Check Caller Privileges:<br>Is Caller Admin or Superadmin?", 150, 375, 260, 50, "decision")
    add_node(root, "e_err_auth", "Access Denied (HTTP 403):<br>Interns cannot modify DTR records", 460, 375, 250, 50, "error")

    add_node(root, "e_protect_chk", "Check protect_controlled_scan Trigger:<br>Is Record a Superadmin Controlled Scan?", 150, 460, 260, 55, "decision")
    add_node(root, "e_immut_rule", "ENFORCE SCAN IMMUTABILITY:<br>actual_scan_time remains PERMANENTLY UNCHANGED<br>Only recorded_scan_time / dtr_time is adjusted", 460, 460, 280, 60, "process")

    add_node(root, "e_rpc", "Execute Transactional RPC:<br>apply_controlled_dtr_edit / update", 150, 560, 260, 50, "process")
    add_node(root, "e_audit_hist", "Insert into dtr_edit_history:<br>[account_id, field_name, original_value, new_value, modified_by, reason]", 150, 645, 280, 60, "db")
    add_node(root, "e_audit_scan", "Insert into attendance_scan_audit:<br>[event_type='dtr_adjustment', dtr_time, policy_snapshot]", 150, 740, 280, 60, "db")

    add_node(root, "e_sync", "Update attendance_records<br>Synchronize credited hours and daily status", 150, 835, 280, 50, "db")
    add_node(root, "e_resp", "Return HTTP 200 Success Envelope:<br>{success: true, modified_fields_count, status}", 150, 920, 280, 50, "io")
    add_node(root, "e_end", "END: DTR Successfully Corrected & Audited", 150, 1005, 280, 45, "end")

    add_edge(root, "ee1", "e_start", "e_input")
    add_edge(root, "ee2", "e_input", "e_chk_reason")
    add_edge(root, "ee3", "e_chk_reason", "e_err_reason", "Empty")
    add_edge(root, "ee4", "e_chk_reason", "e_auth_chk", "Provided")
    add_edge(root, "ee5", "e_auth_chk", "e_err_auth", "Unauthorized")
    add_edge(root, "ee6", "e_auth_chk", "e_protect_chk", "Authorized")
    add_edge(root, "ee7", "e_protect_chk", "e_immut_rule", "Controlled Scan")
    add_edge(root, "ee8", "e_protect_chk", "e_rpc", "Standard DTR")
    add_edge(root, "ee9", "e_immut_rule", "e_rpc")
    add_edge(root, "ee10", "e_rpc", "e_audit_hist")
    add_edge(root, "ee11", "e_audit_hist", "e_audit_scan")
    add_edge(root, "ee12", "e_audit_scan", "e_sync")
    add_edge(root, "ee13", "e_sync", "e_resp")
    add_edge(root, "ee14", "e_resp", "e_end")

# 10. Audit Trail Flowchart
def get_audit_trail_cells(root):
    add_header(root, "10. DTR EDIT HISTORY & IMMUTABLE SCAN AUDIT TRAIL", "Forensic Data Integrity, Non-Cascading Deletions & Superadmin Governance")
    add_legend(root, 1320, 110)

    add_node(root, "a_start", "START: Attendance Modification Event", 150, 130, 240, 45, "start")
    add_node(root, "a_type", "Determine Audit Event Type", 150, 205, 240, 50, "decision")

    add_node(root, "a_ev_scan", "EVENT: Biometric Scan Recording<br>(event_type = 'scan')", 440, 160, 220, 45, "process")
    add_node(root, "a_ev_edit", "EVENT: Superadmin DTR Override<br>(event_type = 'dtr_adjustment')", 440, 220, 220, 45, "process")
    add_node(root, "a_ev_pol", "EVENT: Controlled Schedule Assignment<br>(event_type = 'control_assigned')", 440, 280, 220, 45, "process")
    add_node(root, "a_ev_del", "EVENT: Audited Attendance Deletion<br>(event_type = 'attendance_deleted')", 440, 340, 220, 45, "process")

    add_node(root, "a_capture", "Capture Forensic Metadata Snapshot:<br>Actor ID, Timestamps, Previous Value, New Value, Reason, Policy", 150, 430, 260, 60, "process")
    add_node(root, "a_store_hist", "Persist to dtr_edit_history Table<br>[Field, Original, New, Modified By, Modified At, Reason]", 150, 525, 260, 55, "db")
    add_node(root, "a_store_scan", "Persist to attendance_scan_audit Table<br>[Immutable RLS, service_role only, No Cascading FKs]", 150, 615, 260, 60, "db")

    add_node(root, "a_query_ui", "Superadmin Accesses Audit Inspector<br>Query Audit Trail with Date & Account Filters", 150, 715, 260, 50, "io")
    add_node(root, "a_timeline", "Render Visual Chronological Audit Timeline<br>Displays original selfie, scan time, and audit reasons", 150, 800, 260, 55, "process")
    add_node(root, "a_export", "Export Forensic Audit Report (CSV / PDF)", 150, 890, 260, 45, "io")
    add_node(root, "a_end", "END: Complete Audit Trail Preserved", 150, 970, 260, 45, "end")

    add_edge(root, "ae1", "a_start", "a_type")
    add_edge(root, "ae2", "a_type", "a_ev_scan", "Scan")
    add_edge(root, "ae3", "a_type", "a_ev_edit", "Edit")
    add_edge(root, "ae4", "a_type", "a_ev_pol", "Policy")
    add_edge(root, "ae5", "a_type", "a_ev_del", "Delete")
    add_edge(root, "ae6", "a_ev_scan", "a_capture")
    add_edge(root, "ae7", "a_ev_edit", "a_capture")
    add_edge(root, "ae8", "a_ev_pol", "a_capture")
    add_edge(root, "ae9", "a_ev_del", "a_capture")
    add_edge(root, "ae10", "a_capture", "a_store_hist")
    add_edge(root, "ae11", "a_store_hist", "a_store_scan")
    add_edge(root, "ae12", "a_store_scan", "a_query_ui")
    add_edge(root, "ae13", "a_query_ui", "a_timeline")
    add_edge(root, "ae14", "a_timeline", "a_export")
    add_edge(root, "ae15", "a_export", "a_end")

# 11. Reports Generation Flowchart
def get_reports_cells(root):
    add_header(root, "11. ATTENDANCE & TRAINEE COMPLIANCE REPORT GENERATION", "Multi-Domain Data Aggregation, Division Filtering & Institutional Export")
    add_legend(root, 1320, 110)

    add_node(root, "rep_start", "START: Admin Opens /admin/reports", 150, 130, 240, 45, "start")
    add_node(root, "rep_type", "Select Target Report Category", 150, 205, 240, 50, "decision")

    add_node(root, "rep_cat1", "ATTENDANCE SUMMARY<br>Monthly Rendered Hours & Absences", 450, 140, 240, 45, "process")
    add_node(root, "rep_cat2", "DTR CIVIL SERVICE FORM 48<br>Consolidated Monthly Sheets", 450, 200, 240, 45, "process")
    add_node(root, "rep_cat3", "DOCUMENT CLEARANCES<br>8-Category Compliance Audit", 450, 260, 240, 45, "process")
    add_node(root, "rep_cat4", "PERFORMANCE EVALUATIONS<br>Supervisor Ratings & Completion", 450, 320, 240, 45, "process")

    add_node(root, "rep_params", "Define Scope & Filters:<br>Date Range (Start/End), Division Filter (ITSD, SMD, etc.)", 150, 400, 260, 50, "io")
    add_node(root, "rep_query", "Execute Aggregation Database Queries<br>(Cached division assignments, indexed scans)", 150, 485, 260, 50, "db")
    add_node(root, "rep_compute", "Compute Summary Metrics & Completion Percentages<br>(485 hr targets, pending clearances count)", 150, 570, 260, 55, "process")

    add_node(root, "rep_format", "Format Data Structures into Tables<br>& Visual Progress Progress Bars", 150, 660, 260, 50, "process")
    add_node(root, "rep_action", "Choose Export Medium", 150, 745, 260, 50, "decision")

    add_node(root, "rep_csv", "Export Structured CSV File<br>(Formatted columns & date timestamps)", 450, 715, 240, 50, "io")
    add_node(root, "rep_pdf", "Export Official Signed PDF Document<br>(Official PNP-ITMS Letterhead)", 450, 785, 240, 50, "io")

    add_node(root, "rep_log", "Log Report Generation Audit Event<br>[actor_id, report_type, generated_at]", 150, 840, 260, 50, "db")
    add_node(root, "rep_end", "END: Compliance Report Distributed", 150, 925, 260, 45, "end")

    add_edge(root, "repe1", "rep_start", "rep_type")
    add_edge(root, "repe2", "rep_type", "rep_cat1", "Attendance")
    add_edge(root, "repe3", "rep_type", "rep_cat2", "DTR")
    add_edge(root, "repe4", "rep_type", "rep_cat3", "Documents")
    add_edge(root, "repe5", "rep_type", "rep_cat4", "Evaluations")
    add_edge(root, "repe6", "rep_cat1", "rep_params")
    add_edge(root, "repe7", "rep_cat2", "rep_params")
    add_edge(root, "repe8", "rep_cat3", "rep_params")
    add_edge(root, "repe9", "rep_cat4", "rep_params")
    add_edge(root, "repe10", "rep_params", "rep_query")
    add_edge(root, "repe11", "rep_query", "rep_compute")
    add_edge(root, "repe12", "rep_compute", "rep_format")
    add_edge(root, "repe13", "rep_format", "rep_action")
    add_edge(root, "repe14", "rep_action", "rep_csv", "CSV")
    add_edge(root, "repe15", "rep_action", "rep_pdf", "PDF")
    add_edge(root, "repe16", "rep_csv", "rep_log")
    add_edge(root, "repe17", "rep_pdf", "rep_log")
    add_edge(root, "repe18", "rep_log", "rep_end")

# 12. Intern End-to-End Workflow
def get_intern_workflow_cells(root):
    add_header(root, "12. INTERN END-TO-END SYSTEM WORKFLOW", "Complete Trainee Journey from Onboarding to Program Clearance")
    add_legend(root, 1320, 110)

    add_node(root, "iw_start", "START: Intern Launches P-IDTMS PWA", 150, 130, 240, 45, "start")
    add_node(root, "iw_login", "Sign In with Assigned Credentials<br>(/login)", 150, 205, 240, 45, "process")
    add_node(root, "iw_legal", "Accept Terms & Privacy Policy<br>(One-time Legal Acceptance Gate)", 150, 280, 240, 50, "decision")
    add_node(root, "iw_face_modal", "Face ID Enrollment Modal Appears<br>Capture & Enroll 3 High-Quality Face Samples", 150, 365, 260, 55, "process")
    add_node(root, "iw_dash", "Intern Dashboard Overview (/intern)<br>Review Completed Hours vs 485 hr Target", 150, 455, 260, 50, "io")

    add_node(root, "iw_choose", "Choose Daily Activity", 150, 540, 260, 50, "decision")

    add_node(root, "iw_act_scan", "DAILY ATTENDANCE SCAN<br>• Morning Arrival Scan (08:00 AM)<br>• Afternoon Departure Scan (05:00 PM)<br>• Dual QR + Face Biometrics", 460, 450, 260, 75, "process")
    add_node(root, "iw_act_dtr", "MONTHLY DTR REVIEW (/intern/dtr)<br>Inspect credited hours & export signed sheet", 460, 540, 260, 50, "process")
    add_node(root, "iw_act_docs", "CLEARANCES & DOCUMENTS (/intern/documents)<br>Upload 8 required clearance categories (25MB limit)", 460, 605, 260, 55, "process")
    add_node(root, "iw_act_proj", "PROJECT HUB & DELIVERABLES (/intern/projects)<br>Submit weekly project milestones & source files", 460, 675, 260, 55, "process")

    add_node(root, "iw_prog", "System Tracks Cumulative Progress<br>& Computes Completion Metrics", 150, 770, 260, 50, "process")
    add_node(root, "iw_eval", "View Performance Evaluation (/intern/evaluation)<br>Unlock final appraisal once published by Supervisor", 150, 855, 260, 55, "io")
    add_node(root, "iw_signout", "Sign Out & End Device Session", 150, 945, 260, 45, "process")
    add_node(root, "iw_end", "END: Successful Trainee Internship Lifecycle", 150, 1025, 260, 45, "end")

    add_edge(root, "iwe1", "iw_start", "iw_login")
    add_edge(root, "iwe2", "iw_login", "iw_legal")
    add_edge(root, "iwe3", "iw_legal", "iw_face_modal", "First Login")
    add_edge(root, "iwe4", "iw_legal", "iw_dash", "Returning")
    add_edge(root, "iwe5", "iw_face_modal", "iw_dash")
    add_edge(root, "iwe6", "iw_dash", "iw_choose")
    add_edge(root, "iwe7", "iw_choose", "iw_act_scan", "Scan Attendance")
    add_edge(root, "iwe8", "iw_choose", "iw_act_dtr", "View DTR")
    add_edge(root, "iwe9", "iw_choose", "iw_act_docs", "Upload Documents")
    add_edge(root, "iwe10", "iw_choose", "iw_act_proj", "Projects")
    add_edge(root, "iwe11", "iw_act_scan", "iw_prog")
    add_edge(root, "iwe12", "iw_act_dtr", "iw_prog")
    add_edge(root, "iwe13", "iw_act_docs", "iw_prog")
    add_edge(root, "iwe14", "iw_act_proj", "iw_prog")
    add_edge(root, "iwe15", "iw_prog", "iw_eval")
    add_edge(root, "iwe16", "iw_eval", "iw_signout")
    add_edge(root, "iwe17", "iw_signout", "iw_end")

# 13. Admin Management Workflow
def get_admin_workflow_cells(root):
    add_header(root, "13. ADMINISTRATIVE MANAGEMENT WORKFLOW", "Attendance Approval Queues, Trainee Onboarding & Oversight")
    add_legend(root, 1320, 110)

    add_node(root, "aw_start", "START: Administrator Signs In", 150, 130, 240, 45, "start")
    add_node(root, "aw_dash", "Access Admin Dashboard (/admin)<br>View active QR token, intern counts, division stats", 150, 205, 250, 50, "io")
    add_node(root, "aw_menu", "Select Administrative Operation", 150, 290, 250, 50, "decision")

    add_node(root, "aw_op1", "ATTENDANCE APPROVAL QUEUE (/admin/attendance-approval)<br>• Review trainee verification selfie photos<br>• Approve or reject individual attendance scans<br>• Execute Bulk DTR Overrides (Suspended/Excused)", 460, 210, 280, 80, "process")
    add_node(root, "aw_op2", "INTERN DIRECTORY (/admin/interns)<br>• Register new interns & assign divisions<br>• Approve biometric renewal requests<br>• Reset passwords & manage account status", 460, 310, 280, 80, "process")
    add_node(root, "aw_op3", "DOCUMENT CLEARANCES REVIEW (/admin/documents)<br>• Inspect submitted clearances (PDS, NBI, MOA)<br>• Approve compliance or request resubmission", 460, 410, 280, 75, "process")
    add_node(root, "aw_op4", "PERFORMANCE EVALUATION HUB (/admin/evaluations)<br>• Score internship competencies across 5 domains<br>• Sign & publish official evaluation ratings", 460, 505, 280, 75, "process")

    add_node(root, "aw_dtr_view", "Open Admin DTR Viewer (/admin/dtr)<br>Inspect Civil Service Form 48 for all interns", 150, 620, 260, 50, "process")
    add_node(root, "aw_edit_dtr", "Perform Audited DTR Correction<br>(Requires mandatory justification reason)", 150, 705, 260, 50, "process")
    add_node(root, "aw_rep", "Generate Program Reports (/admin/reports)<br>Export CSV datasets & printable documents", 150, 790, 260, 50, "io")

    add_node(root, "aw_signout", "Sign Out & Invalidate Admin Session", 150, 875, 260, 45, "process")
    add_node(root, "aw_end", "END: Administrative Operations Completed", 150, 955, 260, 45, "end")

    add_edge(root, "awe1", "aw_start", "aw_dash")
    add_edge(root, "awe2", "aw_dash", "aw_menu")
    add_edge(root, "awe3", "aw_menu", "aw_op1", "Approvals")
    add_edge(root, "awe4", "aw_menu", "aw_op2", "Interns")
    add_edge(root, "awe5", "aw_menu", "aw_op3", "Documents")
    add_edge(root, "awe6", "aw_menu", "aw_op4", "Evaluations")
    add_edge(root, "awe7", "aw_op1", "aw_dtr_view")
    add_edge(root, "awe8", "aw_op2", "aw_dtr_view")
    add_edge(root, "awe9", "aw_op3", "aw_dtr_view")
    add_edge(root, "awe10", "aw_op4", "aw_dtr_view")
    add_edge(root, "awe11", "aw_dtr_view", "aw_edit_dtr")
    add_edge(root, "awe12", "aw_edit_dtr", "aw_rep")
    add_edge(root, "awe13", "aw_rep", "aw_signout")
    add_edge(root, "awe14", "aw_signout", "aw_end")

# 14. Superadmin System Control Workflow
def get_superadmin_workflow_cells(root):
    add_header(root, "14. SUPERADMIN SYSTEM CONTROL WORKFLOW", "Restricted Attendance Schedules, Audit Evidence & Security Administration")
    add_legend(root, 1320, 110)

    add_node(root, "sw_start", "START: Superadmin Signs In", 150, 130, 240, 45, "start")
    add_node(root, "sw_gate", "Access Restricted Attendance Control<br>(/admin/attendance-control - RBAC Gate)", 150, 205, 260, 50, "decision")
    add_node(root, "sw_hub", "SUPERADMIN CONTROL CENTER<br>Exclusive System Configuration & Policy Engine", 150, 290, 260, 50, "subsystem")

    add_node(root, "sw_task", "Select Superadmin Operation", 150, 375, 260, 50, "decision")

    add_node(root, "sw_task1", "CONTROLLED ATTENDANCE PROFILES<br>• Configure shared templates & special timing<br>• Assign individual trainee custom policies<br>• Set duration: Today, Days, Range, Ongoing", 460, 270, 280, 80, "process")
    add_node(root, "sw_task2", "AUDITED DTR OVERRIDES & TIME ADJUSTMENTS<br>• Manually adjust arrival/departure clocks<br>• Mandatory audit reason strictly enforced<br>• Immutable actual_scan_time preserved", 460, 370, 280, 80, "process")
    add_node(root, "sw_task3", "FORENSIC SCAN AUDIT INSPECTOR<br>• Inspect attendance_scan_audit log records<br>• Review before/after timestamps & policy snapshots<br>• Audit administrator and supervisor actions", 460, 470, 280, 80, "process")
    add_node(root, "sw_task4", "SYSTEM DELETION GOVERNANCE<br>• Service-role authorized attendance deletion RPC<br>• Physical scan protection trigger verification<br>• Safeguard forensic biometric artifacts", 460, 570, 280, 80, "process")

    add_node(root, "sw_verify", "Execute Database Trigger Validations<br>(protect_controlled_scan immutability checks)", 150, 680, 260, 50, "db")
    add_node(root, "sw_report", "Export Master Audit Trail & Logs<br>Compliance evidence for law enforcement audit", 150, 765, 260, 50, "io")

    add_node(root, "sw_signout", "Sign Out & Terminate Privileged Session", 150, 850, 260, 45, "process")
    add_node(root, "sw_end", "END: Superadmin Governance Maintained", 150, 930, 260, 45, "end")

    add_edge(root, "swe1", "sw_start", "sw_gate")
    add_edge(root, "swe2", "sw_gate", "sw_hub", "Authorized")
    add_edge(root, "swe3", "sw_hub", "sw_task")
    add_edge(root, "swe4", "sw_task", "sw_task1", "Profiles")
    add_edge(root, "swe5", "sw_task", "sw_task2", "DTR Edit")
    add_edge(root, "swe6", "sw_task", "sw_task3", "Audit Trail")
    add_edge(root, "swe7", "sw_task", "sw_task4", "Governance")
    add_edge(root, "swe8", "sw_task1", "sw_verify")
    add_edge(root, "swe9", "sw_task2", "sw_verify")
    add_edge(root, "swe10", "sw_task3", "sw_verify")
    add_edge(root, "swe11", "sw_task4", "sw_verify")
    add_edge(root, "swe12", "sw_verify", "sw_report")
    add_edge(root, "swe13", "sw_report", "sw_signout")
    add_edge(root, "swe14", "sw_signout", "sw_end")

def main():
    out_dir = "P-IDTMS_Documentation"
    os.makedirs(out_dir, exist_ok=True)
    out_file = os.path.join(out_dir, "P-IDTMS_System_Flowcharts.drawio")

    root = create_flowchart_xml()
    tree = ET.ElementTree(root)
    ET.indent(tree, space="  ", level=0)
    tree.write(out_file, encoding="utf-8", xml_declaration=True)
    print(f"Successfully generated {out_file} ({os.path.getsize(out_file)} bytes)")

if __name__ == "__main__":
    main()
