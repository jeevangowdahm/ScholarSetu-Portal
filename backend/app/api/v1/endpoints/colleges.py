from fastapi import APIRouter, Query
from typing import Optional, List

router = APIRouter(prefix="/colleges", tags=["Colleges & Universities"])

VERIFIED_COLLEGES = [
    {
        "id": 1,
        "name": "Indian Institute of Science (IISc Bangalore)",
        "type": "National Institute of Eminence",
        "country": "India",
        "state": "Karnataka",
        "city": "Bengaluru",
        "accreditation": "NIRF Rank 1 (University) / NAAC A++",
        "website_url": "https://iisc.ac.in",
        "image_url": "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=80",
        "courses": ["B.Sc. Research", "M.Tech", "Ph.D.", "Integrated M.Sc."],
        "associated_scholarships": ["Prime Minister's Research Fellowship (PMRF)", "KVPY Fellowship", "INSPIRE Faculty Award"],
        "is_autonomous": True
    },
    {
        "id": 2,
        "name": "Indian Institute of Technology Bombay (IITB)",
        "type": "Institute of National Importance",
        "country": "India",
        "state": "Maharashtra",
        "city": "Mumbai",
        "accreditation": "NIRF Rank 3 (Overall)",
        "website_url": "https://www.iitb.ac.in",
        "image_url": "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80",
        "courses": ["B.Tech", "Dual Degree", "M.Tech", "Ph.D."],
        "associated_scholarships": ["PM-USP Central Sector", "Reliance Foundation Undergraduate Scholarship", "Tata Trusts Merit Grant"],
        "is_autonomous": True
    },
    {
        "id": 3,
        "name": "R.N.S. Institute of Technology (RNSIT)",
        "type": "VTU Affiliated Autonomous Engineering College",
        "country": "India",
        "state": "Karnataka",
        "city": "Bengaluru",
        "accreditation": "NBA Accredited / NAAC A+",
        "website_url": "https://www.rnsit.ac.in",
        "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=80",
        "courses": ["B.E. Computer Science", "B.E. Information Science", "B.E. AI & ML", "M.Tech", "MBA"],
        "associated_scholarships": ["SSP Karnataka Post-Matric", "AICTE Pragati Scheme for Girls", "Infosys Foundation STEM Grant"],
        "is_autonomous": True
    },
    {
        "id": 4,
        "name": "All India Institute of Medical Sciences (AIIMS New Delhi)",
        "type": "Apex Central Healthcare Institute",
        "country": "India",
        "state": "Delhi",
        "city": "New Delhi",
        "accreditation": "NIRF Rank 1 (Medical)",
        "website_url": "https://www.aiims.edu",
        "image_url": "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=600&q=80",
        "courses": ["MBBS", "MD/MS", "M.Ch", "M.Sc. Nursing"],
        "associated_scholarships": ["MoSJE Top Class Education for SC Students", "AIIMS National Merit Stipend"],
        "is_autonomous": True
    },
    {
        "id": 5,
        "name": "University of Oxford",
        "type": "Global Collegiate University",
        "country": "United Kingdom",
        "state": "Oxfordshire",
        "city": "Oxford",
        "accreditation": "QS World Rank #3",
        "website_url": "https://www.ox.ac.uk",
        "image_url": "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=80",
        "courses": ["M.Sc. Computer Science", "M.Phil Public Policy", "D.Phil Physics", "MBA"],
        "associated_scholarships": ["Chevening UK Master's Scholarship", "Rhodes Scholarship for India", "Oxford-Indira Gandhi Graduate Scholarship"],
        "is_autonomous": True
    },
    {
        "id": 6,
        "name": "Technical University of Munich (TUM)",
        "type": "German University of Excellence",
        "country": "Germany",
        "state": "Bavaria",
        "city": "Munich",
        "accreditation": "QS World Rank #28 / Tuition-Free Public University",
        "website_url": "https://www.tum.de/en/",
        "image_url": "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=80",
        "courses": ["M.Sc. Informatics", "M.Sc. Automotive Engineering", "M.Sc. Data Engineering"],
        "associated_scholarships": ["DAAD Helmut-Schmidt-Programme", "Bavarian State Academic Stipend"],
        "is_autonomous": True
    },
    {
        "id": 7,
        "name": "Harvard University",
        "type": "Ivy League Research University",
        "country": "United States",
        "state": "Massachusetts",
        "city": "Cambridge",
        "accreditation": "QS World Rank #4",
        "website_url": "https://www.harvard.edu",
        "image_url": "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=600&q=80",
        "courses": ["Master in Public Policy (MPP)", "Master of Science (SM)", "Ph.D.", "LL.M."],
        "associated_scholarships": ["Fulbright-Nehru Master's Fellowships", "Tata Education and Development Trust Fund"],
        "is_autonomous": True
    },
    {
        "id": 8,
        "name": "University of Tokyo",
        "type": "National Seven University",
        "country": "Japan",
        "state": "Kanto",
        "city": "Tokyo",
        "accreditation": "Top University in Japan / QS World #28",
        "website_url": "https://www.u-tokyo.ac.jp/en/",
        "image_url": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
        "courses": ["Graduate School of Information Science", "Engineering Master's", "Ph.D."],
        "associated_scholarships": ["MEXT Japanese Government Research Scholarship"],
        "is_autonomous": True
    }
]

@router.get("")
@router.get("/")
def list_colleges(
    search: Optional[str] = Query(None, description="Search by college name, city or course"),
    country: Optional[str] = Query(None, description="Filter by country (India, UK, Germany, USA, Japan)"),
    state: Optional[str] = Query(None, description="Filter by state or province")
):
    results = VERIFIED_COLLEGES
    if country and country != "All":
        results = [c for c in results if c["country"].lower() == country.lower()]
    if state and state != "All":
        results = [c for c in results if c["state"].lower() == state.lower()]
    if search and search.strip():
        q = search.lower().strip()
        results = [
            c for c in results
            if q in c["name"].lower()
            or q in c["city"].lower()
            or any(q in course.lower() for course in c["courses"])
            or any(q in sch.lower() for sch in c["associated_scholarships"])
        ]
    return {
        "success": True,
        "total": len(results),
        "data": results
    }
