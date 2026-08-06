"""
KrishiMitra Database Seeding Script
"""
import asyncio
import uuid
import random
from datetime import datetime, date, timedelta, timezone
from sqlalchemy.future import select

from app.database import AsyncSessionLocal, engine
from app.models.user import User, LanguageEnum, SoilTypeEnum, IrrigationMethodEnum
from app.models.crop import Crop, SeasonEnum
from app.models.scheme import GovernmentScheme, SchemeCategoryEnum
from app.models.mandi import MandiPrice
from app.models.farm_diary import FarmDiaryEntry
from app.models.notification import Notification, Document, ChatMessage
from app.models.community import CommunityQuestion, CommunityAnswer, CommunityTag
from app.models.marketplace import Product, Order, CartItem


async def seed_users(session):
    print("Seeding users...")
    # Check if users already exist
    result = await session.execute(select(User))
    if result.scalars().first():
        print("Users already seeded. Skipping.")
        return

    users = [
        User(
            id=uuid.uuid4(),
            phone="+919876543210",
            email="ramesh@krishimitra.in",
            name="Ramesh Kumar",
            village="Ajnala",
            district="Amritsar",
            state="Punjab",
            pincode="143102",
            farm_size_acres=5.5,
            soil_type=SoilTypeEnum.alluvial,
            irrigation_method=IrrigationMethodEnum.canal,
            crops_grown=["Wheat", "Rice"],
            language=LanguageEnum.pa,
            is_verified=True,
            is_active=True,
            is_admin=False,
            bio="Wheat and rice farmer from Amritsar with 15 years of experience in conventional farming.",
            created_at=datetime.now(timezone.utc) - timedelta(days=90),
            updated_at=datetime.now(timezone.utc) - timedelta(days=90)
        ),
        User(
            id=uuid.uuid4(),
            phone="+919876543211",
            email="lakshmi@krishimitra.in",
            name="Lakshmi Devi",
            village="Alur",
            district="Kurnool",
            state="Andhra Pradesh",
            pincode="518395",
            farm_size_acres=3.2,
            soil_type=SoilTypeEnum.red,
            irrigation_method=IrrigationMethodEnum.drip,
            crops_grown=["Groundnut", "Tomato"],
            language=LanguageEnum.te,
            is_verified=True,
            is_active=True,
            is_admin=False,
            bio="Organic farmer specializing in groundnuts. Active member of local women's self-help group.",
            created_at=datetime.now(timezone.utc) - timedelta(days=60),
            updated_at=datetime.now(timezone.utc) - timedelta(days=60)
        ),
        User(
            id=uuid.uuid4(),
            phone="+919876543212",
            email="abdul@krishimitra.in",
            name="Abdul Khan",
            village="Fatehganj",
            district="Bareilly",
            state="Uttar Pradesh",
            pincode="243501",
            farm_size_acres=8.0,
            soil_type=SoilTypeEnum.alluvial,
            irrigation_method=IrrigationMethodEnum.flood,
            crops_grown=["Sugarcane", "Wheat", "Mustard"],
            language=LanguageEnum.hi,
            is_verified=True,
            is_active=True,
            is_admin=False,
            bio="Sugarcane grower focused on soil quality improvement and mechanization.",
            created_at=datetime.now(timezone.utc) - timedelta(days=45),
            updated_at=datetime.now(timezone.utc) - timedelta(days=45)
        ),
        User(
            id=uuid.uuid4(),
            phone="+919876543213",
            email="sunita@krishimitra.in",
            name="Sunita Sharma",
            village="Gharaunda",
            district="Karnal",
            state="Haryana",
            pincode="132114",
            farm_size_acres=4.0,
            soil_type=SoilTypeEnum.loamy,
            irrigation_method=IrrigationMethodEnum.sprinkler,
            crops_grown=["Wheat", "Mustard", "Potato"],
            language=LanguageEnum.hi,
            is_verified=True,
            is_active=True,
            is_admin=False,
            bio="Progressive vegetable grower adopting micro-sprinklers for resource savings.",
            created_at=datetime.now(timezone.utc) - timedelta(days=30),
            updated_at=datetime.now(timezone.utc) - timedelta(days=30)
        ),
        User(
            id=uuid.uuid4(),
            phone="+919876543214",
            email="balbir@krishimitra.in",
            name="Balbir Singh",
            village="Raisinghnagar",
            district="Sri Ganganagar",
            state="Rajasthan",
            pincode="335051",
            farm_size_acres=12.5,
            soil_type=SoilTypeEnum.sandy,
            irrigation_method=IrrigationMethodEnum.canal,
            crops_grown=["Cotton", "Mustard", "Barley"],
            language=LanguageEnum.pa,
            is_verified=True,
            is_active=True,
            is_admin=False,
            bio="Large-scale cotton farmer operating in the dry canal-fed tracts of Ganganagar.",
            created_at=datetime.now(timezone.utc) - timedelta(days=15),
            updated_at=datetime.now(timezone.utc) - timedelta(days=15)
        )
    ]
    session.add_all(users)
    await session.commit()
    print("Users seeded successfully.")


async def seed_crops(session):
    print("Seeding crops...")
    # Check if crops exist
    result = await session.execute(select(Crop))
    if result.scalars().first():
        print("Crops already seeded. Skipping.")
        return

    crops = [
        Crop(
            name="Rice",
            hindi_name="धान (Chawal)",
            local_names={"te": "వరి", "ta": "நெல்", "pa": "ਝੋਨਾ"},
            season=SeasonEnum.kharif,
            soil_types=["clay", "loamy", "alluvial"],
            min_rainfall_mm=1000.0,
            max_rainfall_mm=1500.0,
            min_temp_celsius=20.0,
            max_temp_celsius=38.0,
            growing_period_days=120,
            description="Rice is the staple food crop for a majority of India's population. It is a tropical crop requiring high temperature, high humidity, and abundant water.",
            image_url="https://images.unsplash.com/photo-1536631980011-791f541e792e",
            avg_yield_quintals_per_acre=22.5,
            avg_market_price_per_quintal=2300.0,
            avg_input_cost_per_acre=18000.0
        ),
        Crop(
            name="Wheat",
            hindi_name="गेहूं (Gehun)",
            local_names={"te": "గోధుమ", "ta": "கோதுமை", "pa": "ਕਣਕ"},
            season=SeasonEnum.rabi,
            soil_types=["alluvial", "loamy", "black"],
            min_rainfall_mm=500.0,
            max_rainfall_mm=750.0,
            min_temp_celsius=10.0,
            max_temp_celsius=25.0,
            growing_period_days=140,
            description="Wheat is the second most important cereal crop in India. It is a rabi crop requiring a cool growing season and bright sunshine at ripening.",
            image_url="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b",
            avg_yield_quintals_per_acre=20.0,
            avg_market_price_per_quintal=2275.0,
            avg_input_cost_per_acre=14000.0
        ),
        Crop(
            name="Maize",
            hindi_name="मक्का (Makka)",
            local_names={"te": "మొక్కజొన్న", "pa": "मक्की"},
            season=SeasonEnum.kharif,
            soil_types=["alluvial", "red", "loamy"],
            min_rainfall_mm=600.0,
            max_rainfall_mm=1000.0,
            min_temp_celsius=21.0,
            max_temp_celsius=27.0,
            growing_period_days=100,
            description="Maize is used both as food and fodder. It grows well in old alluvial soils and requires moderate rainfall and temperature.",
            image_url="https://images.unsplash.com/photo-1551754626-787a49df5d5a",
            avg_yield_quintals_per_acre=25.0,
            avg_market_price_per_quintal=1960.0,
            avg_input_cost_per_acre=12000.0
        ),
        Crop(
            name="Cotton",
            hindi_name="कपास (Kapaas)",
            local_names={"te": "ప్రత్తి", "ta": "பருத்தி", "gu": "કપાસ"},
            season=SeasonEnum.kharif,
            soil_types=["black", "alluvial", "laterite"],
            min_rainfall_mm=500.0,
            max_rainfall_mm=800.0,
            min_temp_celsius=21.0,
            max_temp_celsius=30.0,
            growing_period_days=180,
            description="Cotton is a major cash crop. It grows best in well-drained deep black soils (regur) and requires 210 frost-free days and bright sunshine.",
            image_url="https://images.unsplash.com/photo-1594903306803-b09787bc0004",
            avg_yield_quintals_per_acre=8.0,
            avg_market_price_per_quintal=7500.0,
            avg_input_cost_per_acre=22000.0
        ),
        Crop(
            name="Sugarcane",
            hindi_name="गन्ना (Ganna)",
            local_names={"te": "చెరకు", "ta": "கரும்பு", "mr": "ऊस"},
            season=SeasonEnum.perennial,
            soil_types=["alluvial", "black", "loamy"],
            min_rainfall_mm=750.0,
            max_rainfall_mm=1200.0,
            min_temp_celsius=21.0,
            max_temp_celsius=27.0,
            growing_period_days=360,
            description="Sugarcane is a long-duration tropical cash crop requiring hot, humid climate and reliable irrigation or heavy rainfall.",
            image_url="https://images.unsplash.com/photo-1595855759920-86582396756a",
            avg_yield_quintals_per_acre=320.0,
            avg_market_price_per_quintal=340.0,
            avg_input_cost_per_acre=45000.0
        ),
        Crop(
            name="Mustard",
            hindi_name="सरसों (Sarso)",
            local_names={"te": "ఆవాలు", "pa": "ਸਰ੍ਹੋਂ"},
            season=SeasonEnum.rabi,
            soil_types=["alluvial", "sandy", "loamy"],
            min_rainfall_mm=350.0,
            max_rainfall_mm=500.0,
            min_temp_celsius=10.0,
            max_temp_celsius=25.0,
            growing_period_days=110,
            description="Mustard is an important oilseed crop. It requires cool temperatures and dry, clear weather during seed development.",
            image_url="https://images.unsplash.com/photo-1528642352824-387063d8d64f",
            avg_yield_quintals_per_acre=7.5,
            avg_market_price_per_quintal=5650.0,
            avg_input_cost_per_acre=9000.0
        ),
        Crop(
            name="Soyabean",
            hindi_name="सोयाबीन (Soyabean)",
            local_names={"te": "సోయాబీన్", "mr": "सोयाबीन"},
            season=SeasonEnum.kharif,
            soil_types=["black", "loamy", "alluvial"],
            min_rainfall_mm=600.0,
            max_rainfall_mm=900.0,
            min_temp_celsius=18.0,
            max_temp_celsius=32.0,
            growing_period_days=105,
            description="Soyabean is a high-protein oilseed crop that helps fix atmospheric nitrogen in the soil, making it excellent for crop rotation.",
            image_url="https://images.unsplash.com/photo-1599599810769-bcde5a160d32",
            avg_yield_quintals_per_acre=10.0,
            avg_market_price_per_quintal=4600.0,
            avg_input_cost_per_acre=11000.0
        ),
        Crop(
            name="Chickpea",
            hindi_name="चना (Chana / Gram)",
            local_names={"te": "శనగలు", "ta": "கொண்டைக்கடலை", "pa": "ਛੋਲੇ"},
            season=SeasonEnum.rabi,
            soil_types=["alluvial", "loamy", "black"],
            min_rainfall_mm=400.0,
            max_rainfall_mm=600.0,
            min_temp_celsius=15.0,
            max_temp_celsius=25.0,
            growing_period_days=120,
            description="Chickpea is the leading pulse crop in India, grown in cool, dry seasons with minimal irrigation requirements.",
            image_url="https://images.unsplash.com/photo-1626132647523-66f5bf380027",
            avg_yield_quintals_per_acre=8.0,
            avg_market_price_per_quintal=5440.0,
            avg_input_cost_per_acre=9500.0
        ),
        Crop(
            name="Pigeon Pea",
            hindi_name="अरहर / तुअर (Arhar)",
            local_names={"te": "కందులు", "mr": "तूर"},
            season=SeasonEnum.kharif,
            soil_types=["red", "black", "loamy"],
            min_rainfall_mm=600.0,
            max_rainfall_mm=1000.0,
            min_temp_celsius=20.0,
            max_temp_celsius=35.0,
            growing_period_days=180,
            description="Also known as Tur, pigeon pea is a deep-rooted drought-resistant pulse crop cultivated widely in central and southern India.",
            image_url="https://images.unsplash.com/photo-1615485290382-441e4d049cb5",
            avg_yield_quintals_per_acre=6.5,
            avg_market_price_per_quintal=7000.0,
            avg_input_cost_per_acre=10500.0
        ),
        Crop(
            name="Groundnut",
            hindi_name="मूंगफली (Mungfali)",
            local_names={"te": "వేరుశనగ", "ta": "நிலக்கடலை", "gu": "મગફળી"},
            season=SeasonEnum.kharif,
            soil_types=["sandy", "red", "loamy"],
            min_rainfall_mm=500.0,
            max_rainfall_mm=750.0,
            min_temp_celsius=20.0,
            max_temp_celsius=30.0,
            growing_period_days=115,
            description="Groundnut is a premium oilseed crop that matures underground, requiring light sandy-loam soils to allow pod development.",
            image_url="https://images.unsplash.com/photo-1592394533824-9440e5d68530",
            avg_yield_quintals_per_acre=12.0,
            avg_market_price_per_quintal=6375.0,
            avg_input_cost_per_acre=15000.0
        ),
        Crop(
            name="Potato",
            hindi_name="आलू (Aloo)",
            local_names={"te": "బంగాళదుంప", "ta": "உருளைக்கிழங்கு"},
            season=SeasonEnum.rabi,
            soil_types=["loamy", "alluvial", "sandy"],
            min_rainfall_mm=450.0,
            max_rainfall_mm=600.0,
            min_temp_celsius=15.0,
            max_temp_celsius=22.0,
            growing_period_days=95,
            description="Potato is a major horticultural tuber crop. It requires cool climatic conditions, ample compost, and regular irrigation.",
            image_url="https://images.unsplash.com/photo-1518977676601-b53f82aba655",
            avg_yield_quintals_per_acre=90.0,
            avg_market_price_per_quintal=1500.0,
            avg_input_cost_per_acre=32000.0
        ),
        Crop(
            name="Onion",
            hindi_name="प्याज (Pyaz)",
            local_names={"te": "ఉల్లిపాయ", "ta": "வெங்காயம்", "mr": "कांदा"},
            season=SeasonEnum.rabi,
            soil_types=["loamy", "alluvial", "red"],
            min_rainfall_mm=500.0,
            max_rainfall_mm=750.0,
            min_temp_celsius=15.0,
            max_temp_celsius=30.0,
            growing_period_days=120,
            description="Onion is a high-value bulb crop grown across various seasons but primarily in rabi. It demands well-drained fertile soils.",
            image_url="https://images.unsplash.com/photo-1508747703725-719777637510",
            avg_yield_quintals_per_acre=75.0,
            avg_market_price_per_quintal=2000.0,
            avg_input_cost_per_acre=24000.0
        ),
        Crop(
            name="Tomato",
            hindi_name="टमाटर (Tamatar)",
            local_names={"te": "టమోటా", "ta": "தக்காளி"},
            season=SeasonEnum.zaid,
            soil_types=["loamy", "sandy", "red"],
            min_rainfall_mm=400.0,
            max_rainfall_mm=600.0,
            min_temp_celsius=18.0,
            max_temp_celsius=30.0,
            growing_period_days=90,
            description="Tomato is one of the most widely grown vegetable crops, sensitive to frost and waterlogging, requiring staking for best yield.",
            image_url="https://images.unsplash.com/photo-1592924357228-91a4daadcfea",
            avg_yield_quintals_per_acre=120.0,
            avg_market_price_per_quintal=1800.0,
            avg_input_cost_per_acre=28000.0
        ),
        Crop(
            name="Garlic",
            hindi_name="लहसुन (Lahsun)",
            local_names={"te": "వెల్లుల్లి", "ta": "பூண்டு"},
            season=SeasonEnum.rabi,
            soil_types=["loamy", "alluvial", "clay"],
            min_rainfall_mm=500.0,
            max_rainfall_mm=700.0,
            min_temp_celsius=12.0,
            max_temp_celsius=25.0,
            growing_period_days=150,
            description="Garlic is an agricultural spice bulb crop. It is relatively frost-hardy and prefers organic-rich loamy soil.",
            image_url="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383",
            avg_yield_quintals_per_acre=40.0,
            avg_market_price_per_quintal=8000.0,
            avg_input_cost_per_acre=35000.0
        ),
        Crop(
            name="Ginger",
            hindi_name="अदरक (Adrak)",
            local_names={"te": "అల్లం", "ta": "இஞ்சி", "ml": "ഇഞ്ചി"},
            season=SeasonEnum.kharif,
            soil_types=["sandy", "laterite", "loamy"],
            min_rainfall_mm=1200.0,
            max_rainfall_mm=1800.0,
            min_temp_celsius=20.0,
            max_temp_celsius=32.0,
            growing_period_days=240,
            description="Ginger is a shade-loving rhizome spice crop that demands high soil organic matter and excellent water drainage.",
            image_url="https://images.unsplash.com/photo-1599940824399-b87987ceb72a",
            avg_yield_quintals_per_acre=35.0,
            avg_market_price_per_quintal=9000.0,
            avg_input_cost_per_acre=48000.0
        ),
        Crop(
            name="Turmeric",
            hindi_name="हल्दी (Haldi)",
            local_names={"te": "పసుపు", "ta": "மஞ்சள்"},
            season=SeasonEnum.kharif,
            soil_types=["loamy", "clay", "laterite"],
            min_rainfall_mm=1000.0,
            max_rainfall_mm=1500.0,
            min_temp_celsius=20.0,
            max_temp_celsius=35.0,
            growing_period_days=260,
            description="Turmeric is a major commercial spice crop. It is propagation-ready from rhizomes and thrives in warm, humid climates.",
            image_url="https://images.unsplash.com/photo-1618220179428-22790b461013",
            avg_yield_quintals_per_acre=30.0,
            avg_market_price_per_quintal=7200.0,
            avg_input_cost_per_acre=42000.0
        ),
        Crop(
            name="Cauliflower",
            hindi_name="फूलगोभी (Phoolgobhi)",
            local_names={"te": "క్యालీఫ్లవర్", "ta": "காலிஃபிளவர்"},
            season=SeasonEnum.rabi,
            soil_types=["loamy", "clay", "alluvial"],
            min_rainfall_mm=450.0,
            max_rainfall_mm=600.0,
            min_temp_celsius=15.0,
            max_temp_celsius=20.0,
            growing_period_days=85,
            description="Cauliflower is a cool-season cole crop requiring rich soil and strict moisture control for curd development.",
            image_url="https://images.unsplash.com/photo-1568584711075-3d021a7c3ec3",
            avg_yield_quintals_per_acre=60.0,
            avg_market_price_per_quintal=2200.0,
            avg_input_cost_per_acre=16000.0
        ),
        Crop(
            name="Cabbage",
            hindi_name="पत्तागोभी (Pattagobhi)",
            local_names={"te": "कैबेज", "ta": "முட்டைக்கோஸ்"},
            season=SeasonEnum.rabi,
            soil_types=["loamy", "clay", "alluvial"],
            min_rainfall_mm=500.0,
            max_rainfall_mm=700.0,
            min_temp_celsius=15.0,
            max_temp_celsius=21.0,
            growing_period_days=90,
            description="Cabbage is a leafy vegetable crop growing best in cool moist climates. Highly responsive to nitrogen fertilizers.",
            image_url="https://images.unsplash.com/photo-1506806732259-39c2d0268443",
            avg_yield_quintals_per_acre=80.0,
            avg_market_price_per_quintal=1200.0,
            avg_input_cost_per_acre=14000.0
        ),
        Crop(
            name="Chilli",
            hindi_name="मिर्च (Mirch)",
            local_names={"te": "మిరపకాయ", "ta": "மிளகாய்"},
            season=SeasonEnum.kharif,
            soil_types=["black", "red", "loamy"],
            min_rainfall_mm=600.0,
            max_rainfall_mm=1000.0,
            min_temp_celsius=20.0,
            max_temp_celsius=35.0,
            growing_period_days=140,
            description="Chilli acts as both a spice and vegetable. It grows under warm conditions but is highly sensitive to waterlogging.",
            image_url="https://images.unsplash.com/photo-1588166524941-3bf61a9c41db",
            avg_yield_quintals_per_acre=15.0,
            avg_market_price_per_quintal=18000.0,
            avg_input_cost_per_acre=32000.0
        ),
        Crop(
            name="Barley",
            hindi_name="जौ (Jau)",
            local_names={"te": "బార్లీ", "pa": "ਜੌਂ"},
            season=SeasonEnum.rabi,
            soil_types=["sandy", "loamy", "alluvial"],
            min_rainfall_mm=350.0,
            max_rainfall_mm=500.0,
            min_temp_celsius=10.0,
            max_temp_celsius=24.0,
            growing_period_days=115,
            description="Barley is a highly drought-tolerant rabi cereal crop, frequently grown on poor soils where wheat cannot thrive.",
            image_url="https://images.unsplash.com/photo-1531250179944-84e441527750",
            avg_yield_quintals_per_acre=16.0,
            avg_market_price_per_quintal=2025.0,
            avg_input_cost_per_acre=10000.0
        )
    ]
    session.add_all(crops)
    await session.commit()
    print("Crops seeded successfully.")


async def seed_schemes(session):
    print("Seeding government schemes...")
    # Check if schemes exist
    result = await session.execute(select(GovernmentScheme))
    if result.scalars().first():
        print("Schemes already seeded. Skipping.")
        return

    schemes = [
        # Central Schemes (State is NULL)
        GovernmentScheme(
            name="Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
            hindi_name="प्रधानमंत्री किसान सम्मान निधि",
            description="A central sector scheme that provides income support of ₹6,000 per year in three equal installments to all landholding farmer families across the country.",
            benefits="Direct benefit transfer of ₹6,000 annually, paid in three installments of ₹2,000 each directly into the bank accounts of farmers.",
            application_process="Farmers can register via PM-Kisan portal, Common Service Centres (CSCs), or through local Revenue Officers (Patwaris).",
            eligibility_criteria={"landholding": "Required", "exclusion_criteria": "Institutional landowners, professional practitioners, taxpayers, and pensioners receiving >₹10,000/month are excluded."},
            required_documents=["Aadhaar Card", "Landholding Ownership Document (Khatauni)", "Bank Passbook Copy", "Mobile Number linked with Aadhaar"],
            official_url="https://pmkisan.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="₹6,000 per year",
            is_active=True
        ),
        GovernmentScheme(
            name="Pradhan Mantri Fasal Bima Yojana (PMFBY)",
            hindi_name="प्रधानमंत्री फसल बीमा योजना",
            description="A government-sponsored crop insurance scheme that integrates multiple stakeholders to offer comprehensive risk cover against crop failure.",
            benefits="Financial support to farmers suffering crop loss/damage arising out of unforeseen events. Premium rates are very low: 1.5% for Rabi, 2.0% for Kharif crops, and 5% for commercial/horticultural crops.",
            application_process="Applications can be submitted through the PMFBY portal, banks, CSCs, or insurance company agents before the specified crop cutoff dates.",
            eligibility_criteria={"farm_status": "All farmers including sharecroppers and tenant farmers growing notified crops in notified areas are eligible."},
            required_documents=["Land Records (RoR/Adangal)", "Sowing Certificate", "Bank Account Details", "Aadhaar Card"],
            official_url="https://pmfby.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.insurance,
            benefit_amount="Sum insured depends on crop and area scale of finance",
            is_active=True
        ),
        GovernmentScheme(
            name="Kisan Credit Card (KCC) Scheme",
            hindi_name="किसान क्रेडिट कार्ड योजना",
            description="Provides farmers with timely access to credit for their cultivation and maintenance requirements, alongside consumption needs and investment credit.",
            benefits="Access to operational credit at highly subsidized interest rates (effectively 4% per annum upon prompt repayment). Sub-limit for animal husbandry and fisheries included.",
            application_process="Apply at any public or private commercial bank, regional rural bank, or cooperative bank branch using the simplified KCC form.",
            eligibility_criteria={"farmer_types": ["Owner-cultivators", "Tenant farmers", "Sharecroppers", "Self Help Groups (SHGs) of farmers"]},
            required_documents=["Completed application form", "Land revenue records", "Aadhaar/PAN/Voter ID", "Passport size photograph"],
            official_url="https://www.rbi.org.in",
            ministry="Ministry of Finance / Ministry of Agriculture",
            state=None,
            category=SchemeCategoryEnum.loan,
            benefit_amount="Up to ₹3 Lakh credit limit at 4% interest rate",
            is_active=True
        ),
        GovernmentScheme(
            name="Soil Health Card Scheme",
            hindi_name="मृदा स्वास्थ्य कार्ड योजना",
            description="Promotes soil-test based nutrient management. Soil health cards are issued to farmers showing crop-wise fertilizer recommendations based on 12 key soil parameters.",
            benefits="Free soil testing and customized recommendations for chemical and organic fertilizer inputs to optimize input costs and maintain soil productivity.",
            application_process="Agricultural extension officers collect samples from fields. Cards are generated and delivered through village-level campaigns or the online portal.",
            eligibility_criteria={"ownership": "All landholders across India."},
            required_documents=["Farmer basic details", "Land survey number (Khasra)"],
            official_url="https://soilhealth.dac.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.training,
            benefit_amount="Free soil testing & customized recommendation report",
            is_active=True
        ),
        GovernmentScheme(
            name="Pradhan Mantri Kisan Maan-Dhan Yojana (PM-KMY)",
            hindi_name="प्रधानमंत्री किसान मान-धन योजना",
            description="A voluntary and contributory pension scheme for small and marginal farmers to secure their livelihood post-60 years of age.",
            benefits="Assured monthly pension of ₹3,000 upon reaching 60 years. Monthly contribution ranges from ₹55 to ₹200 based on entry age, with matching contribution from central government.",
            application_process="Registration can be done online or via CSCs. Contributions are automatically auto-debited from linked bank accounts or PM-KISAN payouts.",
            eligibility_criteria={"age": "18 to 40 years", "landholding": "Under 2 hectares of cultivable land"},
            required_documents=["Aadhaar Card", "Bank Passbook", "Land record copy"],
            official_url="https://pmkmy.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.loan,
            benefit_amount="₹3,000 monthly pension post-retirement",
            is_active=True
        ),
        GovernmentScheme(
            name="Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
            hindi_name="प्रधानमंत्री कृषि सिंचाई योजना",
            description="Aims to expand water accessibility under 'Har Khet Ko Pani' and maximize water use efficiency through 'Per Drop More Crop' micro-irrigation technologies.",
            benefits="Up to 55% subsidy for small/marginal farmers and 45% for other farmers on micro-irrigation systems (drip and sprinkler) setup costs.",
            application_process="Apply online at state-specific portal of Horticulture/Agriculture department, or via empaneled micro-irrigation equipment manufacturers.",
            eligibility_criteria={"water_access": "Farmers owning agricultural land with a viable water source. Cooperative farms and SHGs are also eligible."},
            required_documents=["Land documents (RoR)", "Water availability certificate", "Aadhaar card", "Electricity bill (for motor connection)"],
            official_url="https://pmksy.gov.in",
            ministry="Ministry of Jal Shakti / Ministry of Agriculture",
            state=None,
            category=SchemeCategoryEnum.equipment,
            benefit_amount="45% - 55% subsidy on drip/sprinkler systems",
            is_active=True
        ),
        GovernmentScheme(
            name="Paramparagat Krishi Vikas Yojana (PKVY)",
            hindi_name="परम्परागत कृषि विकास योजना",
            description="Supports and promotes organic farming through a cluster-based approach, ensuring chemical-free production and certified market linkages.",
            benefits="Assistance of ₹50,000 per hectare for 3 years, of which 62% (₹31,000) is given directly to farmers as incentives for organic seeds, inputs, and composting.",
            application_process="Form agricultural clusters of minimum 20 hectares (50 acres) and contact local block agricultural officer for enrollment.",
            eligibility_criteria={"cluster_size": "Group of farmers willing to convert land to organic practices in a cluster format."},
            required_documents=["Aadhaar card", "Land holding record", "Bank passbook copy", "Organic transition affidavit"],
            official_url="https://pgsindia-ncof.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.training,
            benefit_amount="₹50,000 per hectare financial support over 3 years",
            is_active=True
        ),
        GovernmentScheme(
            name="Agriculture Infrastructure Fund (AIF)",
            hindi_name="कृषि बुनियादी ढांचा कोष",
            description="A medium-to-long term debt financing facility for investment in viable projects for post-harvest management infrastructure and community farming assets.",
            benefits="3% interest subvention per annum on bank loans up to ₹2 Crore for up to 7 years. Credit guarantee cover under CGTMSE for loans up to ₹2 Crore.",
            application_process="Register project details and apply online through the AIF portal. Applications are routed directly to participating banks.",
            eligibility_criteria={"entities": ["Farmers", "FPOs", "Primary Agricultural Credit Societies (PACS)", "Agri-entrepreneurs"]},
            required_documents=["Detailed Project Report (DPR)", "Land documents/lease", "KYC of promoters", "Bank loan application papers"],
            official_url="https://agriinfra.dac.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.loan,
            benefit_amount="3% interest discount on development loans",
            is_active=True
        ),
        GovernmentScheme(
            name="Sub-Mission on Agricultural Mechanization (SMAM)",
            hindi_name="कृषि यंत्रीकरण पर उप-मिशन",
            description="Promotes agricultural mechanization to improve output and reduce labor inputs. Offers financial subsidies for buying tractors, tillers, rotavators, and harvesters.",
            benefits="Financial assistance ranging from 40% to 50% of the cost of farm machinery. Special benefits for custom hiring center installations.",
            application_process="Register on the central agricultural mechanization DBT portal and apply for specific machinery subsidy allocations.",
            eligibility_criteria={"registration": "Registered farmers. Priority given to women, SC/ST, and small/marginal farmers."},
            required_documents=["Aadhaar Card", "Land records", "Category certificate (if applicable)", "Quotation of equipment from authorized dealer"],
            official_url="https://agrimachinery.nic.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.equipment,
            benefit_amount="40% to 50% subsidy on farm implements",
            is_active=True
        ),
        GovernmentScheme(
            name="National Food Security Mission (NFSM)",
            hindi_name="राष्ट्रीय खाद्य सुरक्षा मिशन",
            description="Focuses on increasing the production of rice, wheat, pulses, coarse cereals, and commercial crops through area expansion and productivity enhancement.",
            benefits="Distribution of high yielding variety seeds at subsidized rates, free distribution of seed mini-kits, and training on advanced crop cultivation technologies.",
            application_process="Subsidized seeds and inputs are distributed through block agricultural department offices and cooperative societies.",
            eligibility_criteria={"crop_focus": "Farmers growing cereals, pulses, or oilseeds in notified NFSM districts."},
            required_documents=["Aadhaar Card", "Land ownership proof", "Bank passbook"],
            official_url="https://www.nfsm.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="Subsidized seeds, micronutrients, and crop mini-kits",
            is_active=True
        ),
        GovernmentScheme(
            name="PM KUSUM (Component B)",
            hindi_name="पीएम कुसुम योजना - घटक बी",
            description="Supports the installation of standalone off-grid solar-powered agriculture pumps for irrigation to reduce reliance on grid electricity and diesel engines.",
            benefits="Government provides up to 60% subsidy (30% central + 30% state) on solar pump installation costs. Farmer contribution is limited to 40%.",
            application_process="Apply online at the designated PM KUSUM state implementation portal, managed by renewable energy agencies.",
            eligibility_criteria={"utility": "Farmers with agriculture land requiring off-grid irrigation solutions. Must have a boring/well source ready."},
            required_documents=["Land documents", "Aadhaar Card", "Boring certification", "Bank account details"],
            official_url="https://mnre.gov.in",
            ministry="Ministry of New and Renewable Energy",
            state=None,
            category=SchemeCategoryEnum.equipment,
            benefit_amount="60% subsidy on solar water pump setup",
            is_active=True
        ),
        GovernmentScheme(
            name="National Mission on Edible Oils - Oil Palm (NMEO-OP)",
            hindi_name="राष्ट्रीय खाद्य तेल - पाम ऑयल मिशन",
            description="A major initiative to scale up domestic oil palm production, focusing on the Northeast region and Andaman & Nicobar islands.",
            benefits="Substantial financial assistance for planting materials (₹29,000/hectare), maintenance, and intercropping support. Assured price (viability price) for fresh fruit bunches.",
            application_process="Enroll at local district agriculture/horticulture departments or tied processing industry offices.",
            eligibility_criteria={"geography": "Farmers holding land in notified potential oil palm cultivation zones."},
            required_documents=["Land certificate", "Aadhaar card", "Bank details", "Agreement with processor"],
            official_url="https://nmeoop.dac.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="Assistance of ₹29,000/ha plus viability price guarantee",
            is_active=True
        ),
        # State-Specific Schemes: Punjab
        GovernmentScheme(
            name="Punjab Crop Diversification Scheme",
            hindi_name="पंजाब फसल विविधीकरण योजना",
            description="Encourages Punjab farmers to shift from water-intensive paddy to alternative crops like maize, pulses, oilseeds, and cotton.",
            benefits="Financial incentive of ₹5,000 per acre to farmers who diversify away from rice to alternative kharif crops, along with guaranteed seed availability.",
            application_process="Register on the Punjab Agriculture Department portal and fill out the diversification verification form.",
            eligibility_criteria={"geography": "Punjab resident farmers who previously cultivated paddy.", "minimum_area": "1 acre"},
            required_documents=["Punjab Domicile Proof", "Land records", "Aadhaar Card", "Self-declaration of crop change"],
            official_url="https://agri.punjab.gov.in",
            ministry="Department of Agriculture and Farmers Welfare, Punjab",
            state="Punjab",
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="₹5,000 per acre incentive",
            is_active=True
        ),
        GovernmentScheme(
            name="Punjab Tubewell Solarization Scheme",
            hindi_name="पंजाब ट्यूबवेल सोलराइजेशन योजना",
            description="Promotes solarizing existing grid-connected electric tubewells under net-metering, allowing farmers to generate clean energy and sell excess to the grid.",
            benefits="80% capital subsidy on solar panel installations. Surplus electricity sold to PSPCL generates direct monthly income for farmers.",
            application_process="Apply online at BEDA/PEDA portal or local PSPCL division offices.",
            eligibility_criteria={"connection": "Punjab farmers with active electricity tubewell connections registered in their names."},
            required_documents=["Electric connection bill", "Land papers", "Aadhaar Card", "PEDA application ID"],
            official_url="https://peda.gov.in",
            ministry="Punjab Energy Development Agency (PEDA)",
            state="Punjab",
            category=SchemeCategoryEnum.equipment,
            benefit_amount="80% solar installation subsidy and net-metering revenue",
            is_active=True
        ),
        GovernmentScheme(
            name="Punjab Seed Subsidy Scheme",
            hindi_name="पंजाब उन्नत बीज सब्सिडी योजना",
            description="Provides high-yielding certified seeds of wheat, paddy, and cotton at subsidized rates directly to farmers through cooperative societies.",
            benefits="Direct subsidy of 50% (capped at ₹1,000 per quintal) on the purchase of certified wheat and paddy seeds.",
            application_process="Obtain seed subsidy coupons from block agriculture offices or apply through the department's web portal before sowing seasons.",
            eligibility_criteria={"limits": "Subsidies limited to maximum 5 acres of seed requirement per farmer."},
            required_documents=["Aadhaar card", "Cooperative society membership ID", "Land ownership book"],
            official_url="https://agri.punjab.gov.in",
            ministry="Department of Agriculture, Punjab",
            state="Punjab",
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="50% seed price discount coupons",
            is_active=True
        ),
        # State-Specific Schemes: Haryana
        GovernmentScheme(
            name="Mera Pani - Meri Virasat Scheme",
            hindi_name="मेरा पानी - मेरी विरासत योजना",
            description="Haryana government incentive scheme to conserve ground water by offering monetary incentives to farmers who shift from paddy to other water-efficient crops.",
            benefits="Direct cash incentive of ₹7,000 per acre for shifting from paddy to Maize, Bajra, Cotton, Pulses, or Horticultural crops.",
            application_process="Farmers must register on the 'Meri Fasal Mera Byora' (MFMB) portal and select the crop replacement options.",
            eligibility_criteria={"geography": "Haryana farmers cultivating in high ground water exploitation zones."},
            required_documents=["MFMB registration ID", "Land records", "Aadhaar Card", "Bank account details"],
            official_url="https://ekharid.haryana.gov.in",
            ministry="Department of Agriculture, Haryana",
            state="Haryana",
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="₹7,000 per acre direct benefit transfer",
            is_active=True
        ),
        GovernmentScheme(
            name="Haryana Crop Residue Management (CRM) Scheme",
            hindi_name="हरियाणा फसल अवशेष प्रबंधन योजना",
            description="Provides financial incentives for in-situ and ex-situ management of crop residue (paddy straw stubble) to prevent stubble burning.",
            benefits="Operational subsidy of ₹1,000 per acre for stubble management, alongside 50% subsidy on purchasing machinery like Super Straw Management Systems (SMS) and Happy Seeders.",
            application_process="Apply on the agricultural machinery portal of Haryana before harvest seasons. Submit bill copy for subsidy disbursal.",
            eligibility_criteria={"machinery": "Haryana individual farmers or custom hiring centers."},
            required_documents=["Machinery purchase invoice", "Aadhaar Card", "Land records", "Verification video showing straw management"],
            official_url="https://agriharyana.gov.in",
            ministry="Agriculture Department, Haryana",
            state="Haryana",
            category=SchemeCategoryEnum.equipment,
            benefit_amount="₹1,000/acre operational reward + 50% machinery subsidy",
            is_active=True
        ),
        GovernmentScheme(
            name="Haryana Bhavantar Bharpayee Yojana (BBY)",
            hindi_name="हरियाणा भावांतर भरपाई योजना",
            description="Protects farmers growing vegetables and fruits from price fluctuations by compensating them when market rates drop below protected minimum prices.",
            benefits="Financial compensation equal to the difference between the government-set base price and the actual mandi sale price of notified horticultural crops.",
            application_process="Register crops on the 'Meri Fasal Mera Byora' portal. The crop sales must occur in authorized Haryana state mandis.",
            eligibility_criteria={"crop_types": "Haryana farmers growing notified vegetables (Potato, Onion, Tomato, Cauliflower, etc.)"},
            required_documents=["Meri Fasal Mera Byora registration", "J-Form showing mandi sale transactions", "Bank details", "Aadhaar"],
            official_url="https://ekharid.haryana.gov.in",
            ministry="Haryana State Agricultural Marketing Board",
            state="Haryana",
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="Price deficit compensation (Difference payout)",
            is_active=True
        ),
        # State-Specific Schemes: Uttar Pradesh
        GovernmentScheme(
            name="UP Kisan Uday Yojana",
            hindi_name="यूपी किसान उदय योजना",
            description="A state initiative to modernize irrigation systems by distributing highly efficient, solar-integrated electric pump sets to registered farmers.",
            benefits="Free distribution of highly energy-efficient 3-phase, 5 HP or 7.5 HP electric agriculture pumps with smart control systems, including 5 years of free maintenance.",
            application_process="Register on the Uttar Pradesh Agriculture Department website under the Kisan Uday section.",
            eligibility_criteria={"electric_connection": "Farmers holding valid electric tubewell connections in rural UP. Small and marginal farmers prioritized."},
            required_documents=["Tubewell connection papers", "Aadhaar Card", "Land registry (Khatauni)", "Bank details"],
            official_url="https://upagriculture.com",
            ministry="Department of Agriculture, Uttar Pradesh",
            state="Uttar Pradesh",
            category=SchemeCategoryEnum.equipment,
            benefit_amount="Free energy-efficient smart irrigation pumps",
            is_active=True
        ),
        GovernmentScheme(
            name="UP Fasal Rin Mochan Yojana",
            hindi_name="यूपी फसल ऋण मोचन योजना",
            description="A farm debt waiver program aimed at clearing outstanding short-term agricultural loans to relieve financial stress.",
            benefits="One-time waiver of outstanding crop loans up to ₹1,00,000 taken from commercial or cooperative banks.",
            application_process="Data is collected directly from banks. Farmers can check status or raise grievances via the Rin Mochan portal.",
            eligibility_criteria={"loan_limit": "Agricultural loans up to ₹1,00,000 disbursed before the cutoff date. Small/marginal landholders only."},
            required_documents=["Loan account details", "Land records", "Aadhaar Card", "Mobile number linked with bank"],
            official_url="https://upkisankarjmaafi.upsdc.gov.in",
            ministry="Department of Finance, Uttar Pradesh",
            state="Uttar Pradesh",
            category=SchemeCategoryEnum.loan,
            benefit_amount="Debt waiver up to ₹1,00,000",
            is_active=True
        ),
        GovernmentScheme(
            name="UP Farm Equipment Subsidy Scheme",
            hindi_name="यूपी कृषि यंत्र अनुदान योजना",
            description="Implements subsidy transfers on modern tools such as rotavators, power tillers, seed drills, and laser land levelers.",
            benefits="Direct subsidy support of up to 50% on purchase price, transferred directly to bank accounts after field verification.",
            application_process="Register online at UP Krishi portal. Booking tokens are generated, and slot allocation is done via lucky draw/first-come-first-serve.",
            eligibility_criteria={"registration": "Must be registered on the UP Agriculture DB (upagriculture.com)."},
            required_documents=["UP Farmer Registration ID", "KYC documents", "Bank passbook", "Authorized dealer quotation"],
            official_url="https://upagriculture.com",
            ministry="Directorate of Agricultural Engineering, Uttar Pradesh",
            state="Uttar Pradesh",
            category=SchemeCategoryEnum.equipment,
            benefit_amount="Up to 50% cash-back subsidy on verified machinery",
            is_active=True
        ),
        # State-Specific Schemes: Rajasthan
        GovernmentScheme(
            name="Rajasthan Krishi Upaj Mandi Pragatisheel Kisan Yojana",
            hindi_name="राजस्थान कृषि उपज मंडी प्रगतिशील किसान योजना",
            description="Supports farmers by providing loans, seed distribution benefits, and rewards to progressive farmers bringing high yields to state mandis.",
            benefits="Cash rewards up to ₹50,000 for progressive farmers, interest-subsidized crop loans, and crop damage relief packages during natural calamities.",
            application_process="Submit yield verification and mandi sales slip records to the nearest Mandi Committee office.",
            eligibility_criteria={"mandi_sellers": "Rajasthan farmers selling their crop produce through RSAMB mandis and generating J-Forms."},
            required_documents=["Mandi J-Form", "Farmer card/Aadhaar", "Land title document"],
            official_url="https://rsamb.rajasthan.gov.in",
            ministry="Rajasthan State Agricultural Marketing Board",
            state="Rajasthan",
            category=SchemeCategoryEnum.loan,
            benefit_amount="Cash awards up to ₹50,000 and subsidized loans",
            is_active=True
        ),
        GovernmentScheme(
            name="Rajasthan Solar Pump Subsidy Scheme",
            hindi_name="राजस्थान सौर ऊर्जा पंप अनुदान योजना",
            description="A state subsidy project supporting installation of grid and off-grid solar pump systems under Rajasthan Horticulture Development Society.",
            benefits="Subsidies of 60% (up to 75% for SC/ST and tribal farmers) for setting up 3 HP to 7.5 HP solar water pump assemblies.",
            application_process="Submit applications on the Rajasthan Single Sign-On (RajSSO) portal under the RajKisan Suvidha app.",
            eligibility_criteria={"irrigation_source": "Farmers possessing farm ponds or open wells/borewells with minimum water capacity."},
            required_documents=["SSO ID", "Boring report certificate", "Land title copy (Jamabandi)", "Aadhaar Card"],
            official_url="https://rajkisan.rajasthan.gov.in",
            ministry="Department of Horticulture, Rajasthan",
            state="Rajasthan",
            category=SchemeCategoryEnum.equipment,
            benefit_amount="60% to 75% solar pump subsidy",
            is_active=True
        ),
        GovernmentScheme(
            name="Rajasthan Drip and Sprinkler Subsidy",
            hindi_name="राजस्थान ड्रिप एवं स्प्रिंकलर सब्सिडी योजना",
            description="Encourages micro-irrigation systems setup in arid zones to minimize water usage for cultivation.",
            benefits="Assistance of 70% to 75% of unit cost of drip/sprinkler systems for small and marginal farmers, and 50% to 60% for other farmers.",
            application_process="Register and apply on RajKisan portal. Field survey is conducted by department officials before approval.",
            eligibility_criteria={"area": "Minimum land holding of 0.2 hectares. Priority to water-scarce blocks."},
            required_documents=["Jamabandi (Land records)", "Soil/Water testing report", "Aadhaar", "Drip design layout from manufacturer"],
            official_url="https://rajkisan.rajasthan.gov.in",
            ministry="Department of Agriculture, Rajasthan",
            state="Rajasthan",
            category=SchemeCategoryEnum.equipment,
            benefit_amount="Up to 75% unit cost subsidy",
            is_active=True
        ),
        # State-Specific Schemes: Andhra Pradesh
        GovernmentScheme(
            name="YSR Rythu Bharosa - PM KISAN",
            hindi_name="वाईएसआर रायथु भरोसा",
            description="Provides financial assistance to landholder farmer families and landless tenant farmers in Andhra Pradesh to support farm inputs purchase.",
            benefits="Annual financial assistance of ₹13,500 per farmer family (including ₹6,000 from central PM-KISAN and ₹7,500 from Andhra Pradesh state government).",
            application_process="Beneficiaries are identified by Rythu Bharosa Kendras (RBKs) at village secretariats. Direct transfer to Aadhaar-enabled bank accounts.",
            eligibility_criteria={"domicile": "Andhra Pradesh resident. Includes landless SC/ST/BC/Minority tenant farmers."},
            required_documents=["Aadhaar Card", "Webland RoR document", "Crop Cultivator Rights Card (CCRC) for tenant farmers", "Bank Passbook"],
            official_url="https://rythubharosa.ap.gov.in",
            ministry="Department of Agriculture, Andhra Pradesh",
            state="Andhra Pradesh",
            category=SchemeCategoryEnum.subsidy,
            benefit_amount="₹13,500 per year per family",
            is_active=True
        ),
        GovernmentScheme(
            name="YSR Free Crop Insurance Scheme",
            hindi_name="वाईएसआर मुफ्त फसल बीमा योजना",
            description="State-run crop insurance scheme ensuring full premium waiver for farmers, where the AP government pays the entire premium on behalf of farmers.",
            benefits="100% crop insurance cover against yield loss due to natural calamities with zero premium cost to registered farmers.",
            application_process="Farmers registering their crops on the e-Crop (e-Karshak) digital platform are automatically enrolled in the insurance database.",
            eligibility_criteria={"e_crop": "Farmers who complete crop booking on AP e-Crop portal for notified crop varieties in notified areas."},
            required_documents=["e-Crop registration receipt", "Aadhaar Card", "Bank account details"],
            official_url="https://ysrrythubharosa.ap.gov.in",
            ministry="Department of Agriculture, Andhra Pradesh",
            state="Andhra Pradesh",
            category=SchemeCategoryEnum.insurance,
            benefit_amount="Full crop insurance cover with zero premium",
            is_active=True
        ),
        GovernmentScheme(
            name="AP Rythu Yantra Scheme",
            hindi_name="आंध्र प्रदेश रायथु यंत्र योजना",
            description="Assists farmer groups in buying high-value agricultural machinery and setting up Community Hiring Centres (CHCs) in villages.",
            benefits="Provides 40% subsidy and 50% bank loan option. Group members only need to contribute 10% of machinery costs.",
            application_process="Register a Rythu Group at the nearest Rythu Bharosa Kendra (RBK) and apply for the CHC package allocation.",
            eligibility_criteria={"grouping": "Group of 5-10 active farmers within the same village secretariat boundary."},
            required_documents=["Group registration certificate", "Aadhaar of all group members", "Resolutions document", "Quotation for CHC machines"],
            official_url="https://agri.ap.gov.in",
            ministry="Department of Agriculture, Andhra Pradesh",
            state="Andhra Pradesh",
            category=SchemeCategoryEnum.equipment,
            benefit_amount="40% subsidy on community hiring center machinery packages",
            is_active=True
        ),
        # Additional Central/General Schemes
        GovernmentScheme(
            name="National Mission for Sustainable Agriculture (NMSA)",
            hindi_name="सतत कृषि के लिए राष्ट्रीय मिशन",
            description="Aims to make agriculture more productive, sustainable, and climate-resilient by promoting location-specific integrated farming systems.",
            benefits="Financial assistance for rainwater harvesting, organic composting, agroforestry plantings, and adopting green manure techniques.",
            application_process="Submit integrated farming development proposal to district agricultural technology management agency (ATMA) officers.",
            eligibility_criteria={"planning": "Farmers willing to transition to multi-crop integrated farming models."},
            required_documents=["Aadhaar Card", "Land records", "Soil health report", "IFS project outline"],
            official_url="https://nmsa.dac.gov.in",
            ministry="Ministry of Agriculture and Farmers Welfare",
            state=None,
            category=SchemeCategoryEnum.training,
            benefit_amount="Financial subsidies for integrated farming setups",
            is_active=True
        ),
        GovernmentScheme(
            name="Gramin Bhandaran Yojana",
            hindi_name="ग्रामीण भंडारण योजना",
            description="Supports the construction or renovation of scientific godowns in rural areas to help farmers store their crops safely and prevent distress sales.",
            benefits="Capital investment subsidy ranging from 25% to 33.33% of the project cost for building storage godowns with capacities from 50 to 10,000 tonnes.",
            application_process="Apply online via NABARD or through commercial/rural banks lending for warehouse construction projects.",
            eligibility_criteria={"project": "Individuals, farmers, FPOs, cooperatives, or agri-entrepreneurs building rural godowns."},
            required_documents=["Blueprints/building layout", "Land registration/non-encumbrance papers", "Estimated cost breakdown", "Bank loan sanction letter"],
            official_url="https://www.nabard.org",
            ministry="Ministry of Agriculture / NABARD",
            state=None,
            category=SchemeCategoryEnum.equipment,
            benefit_amount="25% - 33% capital subsidy on rural warehouse construction",
            is_active=True
        ),
        GovernmentScheme(
            name="Micro Irrigation Fund (MIF) - NABARD",
            hindi_name="सूक्ष्म सिंचाई कोष",
            description="A dedicated fund managed by NABARD to provide interest subvention loans to state governments to help them expand micro-irrigation installations.",
            benefits="Enables state governments to offer additional state subsidies to farmers over and above the central PMKSY incentives, often making drip setups nearly free.",
            application_process="Managed at the state policy level. Farmers receive benefits automatically via enhanced state micro-irrigation subsidies.",
            eligibility_criteria={"system": "State-specific program guidelines apply. Targets water-stressed areas."},
            required_documents=["Application via standard state micro-irrigation pipeline"],
            official_url="https://www.nabard.org",
            ministry="Ministry of Agriculture / NABARD",
            state=None,
            category=SchemeCategoryEnum.equipment,
            benefit_amount="Enhanced state subsidies for micro-irrigation setups",
            is_active=True
        )
    ]
    session.add_all(schemes)
    await session.commit()
    print("Schemes seeded successfully.")


async def seed_mandi_prices(session):
    print("Seeding mandi prices...")
    # Check if mandi prices exist
    result = await session.execute(select(MandiPrice))
    if result.scalars().first():
        print("Mandi prices already seeded. Skipping.")
        return

    # Configuration for generating historical mandi prices (last 30 days)
    # We will generate 30 days of data for 17 combinations = 510 records.
    crops_mandis = [
        # (crop, state, district, mandi, base_price, daily_variance_range)
        ("Wheat", "Punjab", "Amritsar", "Amritsar Mandi", 2275.0, 30.0),
        ("Wheat", "Haryana", "Karnal", "Karnal Mandi", 2290.0, 25.0),
        ("Wheat", "Uttar Pradesh", "Bareilly", "Bareilly Mandi", 2250.0, 40.0),
        ("Rice", "Punjab", "Jalandhar", "Jalandhar Mandi", 2320.0, 35.0),
        ("Rice", "Haryana", "Kurukshetra", "Kurukshetra Mandi", 2340.0, 30.0),
        ("Rice", "Uttar Pradesh", "Varanasi", "Varanasi Mandi", 2280.0, 45.0),
        ("Mustard", "Rajasthan", "Sri Ganganagar", "Sri Ganganagar Mandi", 5650.0, 120.0),
        ("Mustard", "Haryana", "Hisar", "Hisar Mandi", 5700.0, 100.0),
        ("Cotton", "Punjab", "Bathinda", "Bathinda Mandi", 7500.0, 150.0),
        ("Cotton", "Gujarat", "Rajkot", "Rajkot Mandi", 7650.0, 180.0),
        ("Potato", "Uttar Pradesh", "Agra", "Agra Mandi", 1500.0, 50.0),
        ("Potato", "West Bengal", "Hooghly", "Hooghly Mandi", 1600.0, 60.0),
        ("Onion", "Maharashtra", "Nasik", "Lasalgaon Mandi", 2000.0, 80.0),
        ("Onion", "Karnataka", "Bangalore", "Bangalore Mandi", 2150.0, 90.0),
        ("Tomato", "Karnataka", "Kolar", "Kolar Mandi", 1800.0, 200.0),
        ("Tomato", "Maharashtra", "Pune", "Pimpri Mandi", 1750.0, 180.0),
        ("Maize", "Bihar", "Khagaria", "Khagaria Mandi", 1960.0, 40.0)
    ]

    mandi_records = []
    today = date.today()

    # Set random seed to make runs deterministic
    random.seed(42)

    for i in range(30):
        current_date = today - timedelta(days=i)
        for crop, state, district, mandi, base_price, variance in crops_mandis:
            # Generate random daily variation (walk style)
            # Add a sine wave trend to make prices look natural plus minor noise
            trend = 50.0 * math_sin_wave(i) if 'math_sin_wave' in globals() else (50.0 * (i % 7) / 7.0)
            noise = random.uniform(-variance, variance)
            modal = base_price + trend + noise
            modal = round(modal / 5) * 5  # Round to nearest 5 rupees
            
            min_p = round((modal - random.uniform(50.0, 150.0)) / 5) * 5
            max_p = round((modal + random.uniform(50.0, 200.0)) / 5) * 5
            
            # Sanity checks
            if min_p >= modal:
                min_p = modal - 20
            if max_p <= modal:
                max_p = modal + 20

            record = MandiPrice(
                id=uuid.uuid4(),
                crop_name=crop,
                mandi_name=mandi,
                district=district,
                state=state,
                min_price=float(min_p),
                max_price=float(max_p),
                modal_price=float(modal),
                date=current_date,
                unit="Quintal",
                created_at=datetime.combine(current_date, datetime.min.time(), tzinfo=timezone.utc)
            )
            mandi_records.append(record)

    session.add_all(mandi_records)
    await session.commit()
    print(f"Mandi prices seeded successfully: {len(mandi_records)} records added.")


def math_sin_wave(day_index):
    # Quick pure python approximation of sin wave for trends
    import math
    return math.sin(day_index * 0.2)


async def main():
    from app.database import create_tables
    await create_tables()
    async with AsyncSessionLocal() as session:
        try:
            await seed_users(session)
            await seed_crops(session)
            await seed_schemes(session)
            await seed_mandi_prices(session)
            print("🚀 Database seeding completed successfully!")
        except Exception as e:
            print(f"❌ Error occurred during database seeding: {e}")
            raise


if __name__ == "__main__":
    asyncio.run(main())
