// vectorstore/knowledge_base.js
// Comprehensive static knowledge base for SDNBVC — used as keyword search fallback
// when vector embeddings are not yet generated.

'use strict';

const KNOWLEDGE_BASE = [
    // ── COLLEGE OVERVIEW ───────────────────────────────────────────────────────
    {
        id: 'overview-1',
        url: 'https://www.sdnbvc.edu.in/about-us/',
        text: `Shrimathi Devkunvar Nanalal Bhatt Vaishnav College for Women (Autonomous), commonly known as SDNB Vaishnav College or SDNBVC, was established in 1967 under the aegis of the Vaishnav Educational Trust, Chennai. The college is named after generous benefactress Smt. Devkunvar Nanalal Bhatt. It is affiliated to the University of Madras and has been granted Autonomous status. The college is located at 39, McNichols Road, Chetpet, Chennai - 600031, Tamil Nadu, India. Telephone: 044-2836 1363. Email: principal@sdnbvc.edu.in. Website: www.sdnbvc.edu.in.`,
    },
    {
        id: 'overview-2',
        url: 'https://www.sdnbvc.edu.in/about-us/',
        text: `SDNB Vaishnav College for Women has been re-accredited with "A+" Grade by NAAC (National Assessment and Accreditation Council). The college has a legacy of over 55+ years of excellence in women's education. It offers 70+ programmes across UG, PG, and PhD levels in Science, Commerce, Management, Arts, and Vocational streams. The college focuses on holistic development, academic excellence, innovation, and entrepreneurship. The principal's office can be reached at principal@sdnbvc.edu.in.`,
    },
    {
        id: 'overview-3',
        url: 'https://www.sdnbvc.edu.in/about-us/',
        text: `Vision of SDNBVC: To be a Centre of Excellence in Higher Education for Women, fostering holistic development through quality education, research, and innovation, producing graduates who are academically proficient, socially conscious, and globally competitive. Mission: Provide accessible and inclusive quality education; Nurture intellectual curiosity and critical thinking; Foster research, innovation, and entrepreneurship; Develop responsible, ethical citizens and leaders; Promote value-based education and cultural awareness.`,
    },

    // ── PROGRAMMES — UG AIDED ─────────────────────────────────────────────────
    {
        id: 'prog-aided-1',
        url: 'https://www.sdnbvc.edu.in/programmes-offered/',
        text: `SDNBVC Aided UG Programmes: B.A. History and Tourism, B.A. Economics, B.A. English, B.Sc. Mathematics, B.Sc. Statistics, B.Sc. Physics, B.Sc. Chemistry, B.Sc. Plant Biology and Plant Biotechnology, B.Sc. Computer Science, B.Com General. These are government-aided programmes with standard University of Madras fees.`,
    },

    // ── PROGRAMMES — SF UG ────────────────────────────────────────────────────
    {
        id: 'prog-sf-ugA',
        url: 'https://www.sdnbvc.edu.in/programmes-offered/',
        text: `SDNBVC Self-Finance UG Science Programmes: B.Sc. Computer Science, B.Sc. CS with Cognitive Systems, B.Sc. CS with Data Science, B.Sc. CS with Artificial Intelligence, B.Sc. Data Science and Artificial Intelligence, B.Sc. CS with Cloud Computing (new), B.Sc. CS with Cyber Security (new), B.Sc. Visual Communication, B.Sc. Home Science - Clinical Nutrition and Dietetics, B.Sc. Home Science - Nutrition Food Service Mgmt and Dietetics, B.Sc. Psychology.`,
    },
    {
        id: 'prog-sf-ugB',
        url: 'https://www.sdnbvc.edu.in/programmes-offered/',
        text: `SDNBVC Self-Finance UG Commerce and Management Programmes: B.Com General, B.Com Corporate Secretaryship, B.Com Accounting and Finance, B.Com Honours, B.Com Information System Management, B.Com Banking and Insurance Management, B.Com Professional Accounting, B.Com Computer Application, B.Com Fintech and Artificial Intelligence, B.Com Investment Banking (new), B.Com Banking and Fintech (new), B.B.A. (Bachelor of Business Administration), B.B.A. Digital Marketing and Business Analytics, B.B.A. Fashion Management (new), B.B.A. Airport and Airline Management (new), B.C.A. (Bachelor of Computer Application), B.Voc. Travel and Tourism.`,
    },

    // ── PROGRAMMES — PG ───────────────────────────────────────────────────────
    {
        id: 'prog-pg',
        url: 'https://www.sdnbvc.edu.in/programmes-offered/',
        text: `SDNBVC PG Programmes (Self-Finance): M.A. Economics, M.A. English, M.A. Tamil, M.A. Human Resource Management, M.Sc. Applicable Mathematics, M.Sc. Biostatistics, M.Sc. Physics, M.Sc. Chemistry, M.Sc. Plant Biology and Plant Biotechnology, M.Sc. Computer Science, M.Sc. Home Science - Food Science and Nutrition, M.Sc. Counseling Psychology, M.Sc. Data Science and Artificial Intelligence (new), M.Com General, M.Com Accounting and Finance, M.S.W. (Master of Social Work), M.B.A. (pending approval). Eligibility: relevant UG degree with minimum 50% marks.`,
    },

    // ── PROGRAMMES — PhD ──────────────────────────────────────────────────────
    {
        id: 'prog-phd',
        url: 'https://www.sdnbvc.edu.in/research/',
        text: `SDNBVC PhD Programmes (Full Time and Part Time) affiliated to University of Madras: Ph.D. English, Ph.D. Mathematics, Ph.D. Statistics, Ph.D. Plant Biology and Biotechnology, Ph.D. Physics, Ph.D. Chemistry, Ph.D. Computer Science, Ph.D. Commerce, Ph.D. Economics. The Research Cell at SDNBVC coordinates research activities. The college has 20+ PhD supervisors who are recognized guides.`,
    },

    // ── ADMISSIONS ────────────────────────────────────────────────────────────
    {
        id: 'admission-1',
        url: 'https://www.sdnbvc.edu.in/admissions/',
        text: `SDNBVC Admission Process: 1. Download the prospectus from the official website. 2. Check eligibility based on Class 12 marks and stream. 3. Fill the online application form and upload required documents. 4. Admission is based on merit in +2 (Class 12) examinations. A merit list is published. Selected candidates complete enrollment by paying fees and submitting original documents. Admissions are open for 2025-26 academic year.`,
    },
    {
        id: 'admission-2',
        url: 'https://www.sdnbvc.edu.in/admissions/',
        text: `SDNBVC Admission Eligibility: B.Sc. Computer Science and CS specialization courses require Science or Computer Science stream with Mathematics, minimum 50%. B.C.A. requires any stream with Mathematics in 10th or 12th, minimum 50%. B.Com programmes require Commerce stream with minimum 50%. B.B.A. is open for any stream, minimum 50%. B.A. English is open for any stream, minimum 45%. For PG programmes, relevant UG degree with minimum 50% marks is required. Exact eligibility is specified in the official prospectus.`,
    },
    {
        id: 'admission-3',
        url: 'https://www.sdnbvc.edu.in/admissions/',
        text: `Documents required for SDNBVC admission: Class 12 Mark Sheet (original + copies), Class 10 Mark Sheet, Transfer Certificate from previous institution, Migration Certificate (if applicable), Aadhaar Card copy, Community Certificate (BC/MBC/OBC/SC/ST), Recent passport-size photographs (6), Income Certificate (if applicable), Completed application form, Application fee payment receipt, Conduct certificate from school. Apply online at www.sdnbvc.edu.in/admissions/ or download the prospectus.`,
    },

    // ── EXAMINATION ───────────────────────────────────────────────────────────
    {
        id: 'exam-1',
        url: 'https://www.sdnbvc.edu.in/controller-of-examination/',
        text: `SDNBVC Examination Services: The Controller of Examinations office handles all examination-related services. Students can check examination results at http://www.sdnbvc.edu.in/results/. Services include: Hall Ticket download, Exam results, Re-valuation/Re-totalling requests, Mark sheet collection, Provisional certificate, Degree certificate. The college follows the University of Madras examination pattern as it is an Autonomous institution with its own question paper setting.`,
    },
    {
        id: 'exam-2',
        url: 'https://www.sdnbvc.edu.in/controller-of-examination/',
        text: `SDNBVC Grade System: As an Autonomous college, SDNBVC follows a grade-based evaluation system. Internal Assessment (IA) contributes to the final marks. Students must maintain minimum attendance (75%) to write examinations. Arrear examinations are conducted for students who fail. The examination schedule is published on the official website.`,
    },

    // ── RESEARCH ─────────────────────────────────────────────────────────────
    {
        id: 'research-1',
        url: 'https://www.sdnbvc.edu.in/research/',
        text: `SDNBVC Research Cell actively promotes research among faculty and students. The college publishes SIJTRD (SDNBVC International Journal of Trends in Research and Development), an international research journal. Faculty members have received research grants from DST, UGC, DBT, ICSSR, and other national funding agencies. The college has published 200+ research papers in peer-reviewed journals. Multiple patents have been filed by SDNBVC faculty. The IQAC (Internal Quality Assurance Cell) conducts Faculty Development Programmes (FDPs) and prepares Annual Quality Assurance Reports (AQARs).`,
    },

    // ── PLACEMENT ─────────────────────────────────────────────────────────────
    {
        id: 'placement-1',
        url: 'https://www.sdnbvc.edu.in/placement/',
        text: `SDNBVC Placement Cell conducts annual campus recruitment drives. Top recruiting companies include: Infosys, TCS, Wipro, HCL Technologies, Cognizant, Accenture, HDFC Bank, ICICI Bank, Axis Bank, Amazon, Deloitte, Capgemini, IBM, Tech Mahindra, L&T Infotech, Hexaware, Mphasis. The placement cell provides pre-placement training in aptitude, communication skills, group discussion, and mock interviews. The SDNB Centre for Skill Development offers certification courses in digital marketing, Python, data analytics, Tally ERP, cloud computing, spoken English, and IELTS/TOEFL preparation.`,
    },

    // ── DEPARTMENTS ───────────────────────────────────────────────────────────
    {
        id: 'dept-cs',
        url: 'https://www.sdnbvc.edu.in/computational-sciences/',
        text: `SDNBVC School of Computational Sciences offers B.Sc. Computer Science (Aided and SF), B.Sc. CS with Cognitive Systems, B.Sc. CS with Data Science, B.Sc. CS with Artificial Intelligence, B.Sc. CS with Cloud Computing, B.Sc. CS with Cyber Security, B.Sc. Data Science and Artificial Intelligence, B.C.A., M.Sc. Computer Science, M.Sc. Data Science and AI, and Ph.D. Computer Science. The department has modern computer labs, industry collaborations, and active placement records in IT sector.`,
    },
    {
        id: 'dept-commerce',
        url: 'https://www.sdnbvc.edu.in/school-of-commerce/',
        text: `SDNBVC School of Commerce offers: B.Com General (Aided and SF), B.Com Corporate Secretaryship, B.Com Accounting and Finance, B.Com Honours, B.Com Information System Management, B.Com Banking and Insurance Management, B.Com Professional Accounting, B.Com Computer Application, B.Com Fintech and AI, B.Com Investment Banking, B.Com Banking and Fintech, M.Com General, M.Com Accounting and Finance, Ph.D. Commerce. The department prepares students for CA, CS, CMA, banking, and corporate careers.`,
    },
    {
        id: 'dept-management',
        url: 'https://www.sdnbvc.edu.in/school-of-management-studies/',
        text: `SDNBVC School of Management Studies offers: B.B.A. (Bachelor of Business Administration), B.B.A. Digital Marketing and Business Analytics, B.B.A. Fashion Management (new), B.B.A. Airport and Airline Management (new), M.A. Human Resource Management, MBA (pending approval). The department focuses on leadership, entrepreneurship, and industry-ready management skills.`,
    },
    {
        id: 'dept-basic-science',
        url: 'https://www.sdnbvc.edu.in/school-of-basic-sciences/',
        text: `SDNBVC School of Basic Sciences includes departments of: Mathematics (B.Sc. Maths, M.Sc. Applicable Mathematics, Ph.D. Mathematics), Statistics (B.Sc. Statistics, M.Sc. Biostatistics, Ph.D. Statistics), Physics (B.Sc. Physics, M.Sc. Physics, Ph.D. Physics), Chemistry (B.Sc. Chemistry, M.Sc. Chemistry, Ph.D. Chemistry), Plant Biology and Biotechnology (B.Sc., M.Sc., Ph.D.), Psychology (B.Sc. Psychology, M.Sc. Counseling Psychology).`,
    },
    {
        id: 'dept-vocational',
        url: 'https://www.sdnbvc.edu.in/school-of-vocational-studies/',
        text: `SDNBVC School of Vocational Studies offers: B.Sc. Visual Communication, B.Sc. Home Science - Clinical Nutrition and Dietetics, B.Sc. Home Science - Nutrition Food Service Management and Dietetics, M.Sc. Home Science - Food Science and Nutrition, B.Voc. Travel and Tourism, M.S.W. (Master of Social Work). These programmes combine theoretical knowledge with practical industry training.`,
    },

    // ── CONTACT ───────────────────────────────────────────────────────────────
    {
        id: 'contact-1',
        url: 'https://www.sdnbvc.edu.in/',
        text: `SDNBVC Contact Information: Address - 39, McNichols Road, Chetpet, Chennai - 600031, Tamil Nadu, India. Phone: 044-2836 1363. Email: principal@sdnbvc.edu.in. Website: www.sdnbvc.edu.in. Office hours: Monday to Saturday, 9:00 AM to 5:00 PM. The college is accessible by bus (Chetpet bus stop, 500m; routes 27C, 27E, M70, 70D), Metro (Chetpet Metro Station - Green Line), and Rail (Nungambakkam Railway Station, 1.5km).`,
    },

    // ── STUDENT SERVICES ──────────────────────────────────────────────────────
    {
        id: 'student-services',
        url: 'https://www.sdnbvc.edu.in/',
        text: `SDNBVC Student Services include: Library with digital resources and e-journals, NSS (National Service Scheme) and NCC (National Cadet Corps) units, Sports facilities and inter-collegiate competitions, Women's Cell and Grievance Redressal Cell, Canteen, Counseling services, CIS (College Information System) for student academic records, Alumni network, Cultural and co-curricular activities, Language Lab, and Career Guidance Cell.`,
    },

    {
        id: 'fees-1',
        url: 'https://collegedunia.com/college/4489-sdnb-vaishnav-college-for-women-chennai/courses-fees',
        text: `SDNBVC Estimated Fee Structure (Self-Finance): 
        - BCA: Approx. ₹63,000 (Total for 3 years)
        - BBA: Approx. ₹57,000 (Total for 3 years)
        - B.Com General: Approx. ₹60,000 - ₹61,500 (Total for 3 years)
        - B.Sc. Computer Science: Approx. ₹1,89,000 (Total for 3 years)
        - B.Sc. Home Science (Nutrition/Clinical Dietetics): Approx. ₹1,84,000 (Total for 3 years)
        - M.Sc. Programs: ₹41,500 - ₹84,000 (Total for 2 years)
        Note: Fees are estimates and subject to change. Aided program fees are nominal and as per government norms.`,
    },
    {
        id: 'fees-disclaimer',
        url: 'https://www.sdnbvc.edu.in/admissions/',
        text: `SDNBVC fee structure varies by programme. For accurate fee details, please refer to the official prospectus available on the SDNBVC website or contact the admissions office at 044-2836 1363. Aided programme fees are as per government norms and University of Madras regulations. Self-Finance programme fees are specified in the prospectus. Fee concessions may be available based on merit and community certificates.`,
    },
    // ── HOSTEL ────────────────────────────────────────────────────────────────
    {
        id: 'hostel-1',
        url: 'https://www.sdnbvc.edu.in/campus-tour/hostel/',
        text: `SDNBVC Hostel ("A Home Away From Home") was established in 2011. It provides a limited number of seats mainly for out-station UG and PG students (admitted from outside Chromepet). Admission to a college programme does not guarantee a hostel seat. Hostel applications must be submitted along with the college programme application form. The hostel is under the direct control of the Principal (ex-officio warden).`,
    },
    {
        id: 'hostel-2',
        url: 'https://www.sdnbvc.edu.in/campus-tour/hostel/',
        text: `SDNBVC Hostel Facilities: Spacious, airy 3-bed and 4-bed dormitories (AC and non-AC options available), furnished with cots, mattress, study table, and lockers. Amenities include RO drinking water, solar water heaters, computer lab with 25 systems, library with 500+ books, and a clean mess providing nutritious meals. Safety features include 24/7 management monitoring and fire extinguishers.`,
    },
    // ── SCHOLARSHIPS ──────────────────────────────────────────────────────────
    {
        id: 'scholarship-1',
        url: 'https://www.sdnbvc.edu.in/scholarship/',
        text: `SDNBVC provides various scholarships: 1. Government (SC/ST/BC/MBC/Minority). 2. Private Endowments (Kalki Krishnamurthy, Sitaram Jindal). 3. Corporate (Infosys STEM Stars, HDFC Parivartan, Legrand). Requirements: Minimum 75% attendance and merit. Students can apply for 2025-26 scholarships via the official online registration form on the college website.`,
    },
];

module.exports = { KNOWLEDGE_BASE };
