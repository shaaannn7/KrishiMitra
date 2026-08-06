"""
AI Service - Interface with OpenAI, Anthropic, and Google Gemini
"""
import json
from typing import Optional, List, Dict, Any
from loguru import logger

from app.config import settings

# Initialize client variables
_openai_client = None
_anthropic_client = None
_gemini_client = None

def get_openai_client():
    global _openai_client
    if _openai_client is None and settings.OPENAI_API_KEY:
        from openai import OpenAI
        _openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)
    return _openai_client

def get_anthropic_client():
    global _anthropic_client
    if _anthropic_client is None and settings.ANTHROPIC_API_KEY:
        from anthropic import Anthropic
        _anthropic_client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    return _anthropic_client

def get_gemini_client():
    global _gemini_client
    if _gemini_client is None and settings.GOOGLE_AI_API_KEY:
        import google.generativeai as genai
        genai.configure(api_key=settings.GOOGLE_AI_API_KEY)
        _gemini_client = genai
    return _gemini_client


async def chat_with_assistant(
    history: List[Dict[str, str]], 
    new_message: str, 
    language: str = "hi"
) -> str:
    """
    Send messages to AI assistant with contextual conversation history.
    """
    openai_client = get_openai_client()
    anthropic_client = get_anthropic_client()
    gemini_client = get_gemini_client()

    system_prompt = (
        "You are KrishiMitra AI, a knowledgeable and empathetic agricultural specialist "
        "helping Indian farmers. Answer questions accurately regarding crops, pests, soil, "
        f"irrigation, government schemes, and market prices. Always reply in the requested language (code: {language}). "
        "Keep recommendations practical, sustainable, and organic-focused when possible. "
        "Keep your tone respectful and supportive."
    )

    prompt_messages = []
    
    # Check if OpenAI is available
    if openai_client:
        try:
            # Build messages format for OpenAI
            prompt_messages.append({"role": "system", "content": system_prompt})
            for msg in history:
                prompt_messages.append({"role": msg["role"], "content": msg["content"]})
            prompt_messages.append({"role": "user", "content": new_message})
            
            response = openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=prompt_messages,
                temperature=0.7,
                max_tokens=800
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"OpenAI chat failed: {e}")

    # Fallback to Anthropic Claude
    if anthropic_client:
        try:
            claude_messages = []
            for msg in history:
                claude_messages.append({"role": msg["role"], "content": msg["content"]})
            claude_messages.append({"role": "user", "content": new_message})
            
            response = anthropic_client.messages.create(
                model="claude-3-5-sonnet-20241022",
                system=system_prompt,
                messages=claude_messages,
                temperature=0.7,
                max_tokens=800
            )
            return response.content[0].text
        except Exception as e:
            logger.error(f"Anthropic chat failed: {e}")

    # Fallback to Google Gemini
    if gemini_client:
        try:
            model = gemini_client.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=system_prompt
            )
            # Format history for Gemini chat
            gemini_history = []
            for msg in history:
                role = "model" if msg["role"] == "assistant" else "user"
                gemini_history.append({"role": role, "parts": [msg["content"]]})
                
            chat = model.start_chat(history=gemini_history)
            response = chat.send_message(new_message)
            return response.text
        except Exception as e:
            logger.error(f"Google Gemini chat failed: {e}")

    # Mock Fallback in the corresponding language if all API keys are missing
    logger.warning("No AI API keys configured. Using offline mock response generator.")
    return _generate_mock_chat_response(new_message, language)


async def detect_disease_gpt4_vision(
    image_url: str, 
    crop_name: Optional[str] = None
) -> Dict[str, Any]:
    """
    Simulate or execute vision disease scan.
    """
    openai_client = get_openai_client()
    
    if openai_client:
        try:
            prompt = (
                f"Analyze this crop image. Crop mentioned: {crop_name or 'unknown'}. "
                "Detect any disease, confidence level (0.0 to 1.0), severity, details of "
                "treatment (chemical and organic) and prevention protocol. "
                "Return ONLY a JSON block with the fields: "
                "crop_name, disease_name, confidence_score, severity, treatment, prevention."
            )
            response = openai_client.chat.completions.create(
                model="gpt-4o",
                response_format={"type": "json_object"},
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {"type": "image_url", "image_url": {"url": image_url}},
                        ],
                    }
                ],
                max_tokens=500
            )
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            logger.error(f"Vision API scan failed: {e}")

    # Fallback on mock scan (scientifically sound and agricultural descriptions)
    return _generate_mock_disease_scan(crop_name)


async def recommend_crops_ai(
    soil_type: str,
    state: str,
    district: str,
    season: str,
    water_availability: str = "medium",
    farm_size_acres: Optional[float] = None
) -> Dict[str, Any]:
    """
    Generate crop recommendations using LLM.
    """
    openai_client = get_openai_client()
    
    prompt = (
        f"Generate optimal crop recommendations for a farm in India with the following specs:\n"
        f"- Soil Type: {soil_type}\n"
        f"- Location: {district}, {state}\n"
        f"- Season: {season}\n"
        f"- Water Availability: {water_availability}\n"
        f"- Farm Size: {farm_size_acres or 'unspecified'} acres\n\n"
        "Return a JSON response with the following format:\n"
        "{\n"
        '  "recommended_crops": [\n'
        "    {\n"
        '      "name": "Crop Name (English)",\n'
        '      "hindi_name": "Crop Name (Hindi)",\n'
        '      "score": 95.5,\n'
        '      "risk_level": "low/medium/high",\n'
        '      "reasoning": "Reasoning...",\n'
        '      "avg_duration_days": 120,\n'
        '      "estimated_yield_per_acre": 15.0,\n'
        '      "estimated_revenue_per_acre": 45000.0\n'
        "    }\n"
        "  ],\n"
        '  "ai_reasoning": "Summary of environmental factors, seasonal trends, and general advice."\n'
        "}"
    )

    if openai_client:
        try:
            response = openai_client.chat.completions.create(
                model="gpt-4o-mini",
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": "You are a helpful agricultural expert specializing in precision crop recommendation systems. You respond only in JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            logger.error(f"Crop Recommendation LLM failed: {e}")

    # Offline mock logic generator
    return _generate_mock_crop_recommendation(soil_type, state, district, season, water_availability)


# --- OFFLINE HELPER MOCK GENERATORS ---

def _generate_mock_chat_response(query: str, language: str) -> str:
    query_lower = query.lower()
    
    # Simple rule based replies mapped to English and Hindi
    responses = {
        "en": {
            "default": "Hello! I am your KrishiMitra AI Assistant. Please let me know how I can assist you with your crops, weather, or mandi prices today.",
            "disease": "It looks like your crop might be facing a pest or disease issue. Please upload a clear photo using our 'Disease Detection' feature so I can analyze it precisely.",
            "tomato": "Tomatoes grow best in well-drained loamy soils with a pH of 6.0-7.0. Current market rates average ₹1,800 to ₹2,500 per quintal. Watch out for Early Blight.",
            "wheat": "Wheat is a Rabi crop sown in November. It requires loam or clay loam soils and moderate watering. Watch out for Rust diseases.",
            "subsidy": "The government offers subsidies on solar water pumps (PM-KUSUM) and micro-irrigation equipment. You can check the eligibility in our 'Government Schemes' tab.",
        },
        "hi": {
            "default": "नमस्ते! मैं आपका कृषि मित्र एआई सहायक हूँ। कृपया मुझे बताएं कि मैं आज आपकी फसलों, मौसम या मंडी भावों के संबंध में क्या सहायता कर सकता हूँ।",
            "disease": "ऐसा लगता है कि आपकी फसल में कोई कीट या रोग की समस्या है। कृपया हमारे 'रोग पहचान' फीचर का उपयोग करके एक स्पष्ट तस्वीर अपलोड करें ताकि मैं सटीक विश्लेषण कर सकूं।",
            "tomato": "टमाटर जल निकासी वाली दोमट मिट्टी में 6.0-7.0 पीएच पर सबसे अच्छे होते हैं। वर्तमान मंडी दर ₹1,800 से ₹2,500 प्रति क्विंटल है। अगेती झुलसा रोग से सावधान रहें।",
            "wheat": "गेहूं एक रबी फसल है जो नवंबर में बोई जाती है। इसे दोमट मिट्टी और मध्यम सिंचाई की आवश्यकता होती है। रस्ट रोगों से बचाव का ध्यान रखें।",
            "subsidy": "सरकार सौर पंपों (पीएम-कुसुम) और ड्रिप सिंचाई पर सब्सिडी प्रदान करती है। आप 'सरकारी योजनाएं' टैब में पात्रता जांच सकते हैं।",
        }
    }

    lang = language if language in responses else "hi"
    dict_res = responses[lang]
    
    if "disease" in query_lower or "pest" in query_lower or "कीट" in query_lower or "बीमारी" in query_lower:
        return dict_res["disease"]
    elif "tomato" in query_lower or "टमाटर" in query_lower:
        return dict_res["tomato"]
    elif "wheat" in query_lower or "गेहूं" in query_lower:
        return dict_res["wheat"]
    elif "subsidy" in query_lower or "yojana" in query_lower or "योजना" in query_lower or "सब्सिडी" in query_lower:
        return dict_res["subsidy"]
    
    return dict_res["default"]


def _generate_mock_disease_scan(crop_name: Optional[str]) -> Dict[str, Any]:
    crop = (crop_name or "Tomato").capitalize()
    
    diseases = {
        "Tomato": {
            "disease_name": "Early Blight (Alternaria solani)",
            "confidence_score": 0.89,
            "severity": "moderate",
            "treatment": "Organic: Spray Neem oil (1-2%) or Copper Hydroxide. Chemical: Apply Chlorothalonil or Mancozeb as per specified dosage.",
            "prevention": "Rotate crops every 2-3 years, avoid overhead watering to keep leaves dry, remove lower infected foliage early, and maintain spacing."
        },
        "Wheat": {
            "disease_name": "Yellow Rust (Puccinia striiformis)",
            "confidence_score": 0.94,
            "severity": "severe",
            "treatment": "Organic: Apply liquid seaweed extract or compost tea to boost plant immunity. Chemical: Propiconazole (Tilt 25 EC) @ 1 ml/litre of water immediately upon detection.",
            "prevention": "Grow rust-resistant crop varieties, avoid late sowing, and avoid excessive nitrogenous fertilizer application."
        },
        "Rice": {
            "disease_name": "Bacterial Leaf Blight (Xanthomonas oryzae)",
            "confidence_score": 0.85,
            "severity": "moderate",
            "treatment": "Organic: Spray fresh cow dung extract (20%). Chemical: Spray Streptocycline (0.15g) + Copper Oxychloride (2.5g) per litre of water.",
            "prevention": "Ensure balanced fertilizer applications, avoid flooding fields excessively, and secure certified disease-free seeds."
        }
    }
    
    selected = diseases.get(crop, diseases["Tomato"])
    return {
        "crop_name": crop,
        "disease_name": selected["disease_name"],
        "confidence_score": selected["confidence_score"],
        "severity": selected["severity"],
        "treatment": selected["treatment"],
        "prevention": selected["prevention"]
    }


def _generate_mock_crop_recommendation(
    soil_type: str,
    state: str,
    district: str,
    season: str,
    water_availability: str
) -> Dict[str, Any]:
    # Mock agricultural recommendation matching
    recommendations_db = {
        "black": [
            {
                "name": "Cotton",
                "hindi_name": "कपास",
                "score": 92.4,
                "risk_level": "medium",
                "reasoning": "Black soil has excellent water retention capacity, which is ideal for cotton cultivation in warm climates.",
                "avg_duration_days": 180,
                "estimated_yield_per_acre": 8.5,
                "estimated_revenue_per_acre": 52000.0
            },
            {
                "name": "Soybean",
                "hindi_name": "सोयाबीन",
                "score": 88.0,
                "risk_level": "low",
                "reasoning": "Excellent drainage suitability during monsoons, and matches average rainfall expectations.",
                "avg_duration_days": 110,
                "estimated_yield_per_acre": 10.0,
                "estimated_revenue_per_acre": 38000.0
            }
        ],
        "alluvial": [
            {
                "name": "Rice",
                "hindi_name": "धान",
                "score": 95.0,
                "risk_level": "medium",
                "reasoning": "Alluvial soil is highly fertile and holds moisture well, matching water levels in peak season.",
                "avg_duration_days": 135,
                "estimated_yield_per_acre": 20.0,
                "estimated_revenue_per_acre": 40000.0
            },
            {
                "name": "Wheat",
                "hindi_name": "गेहूं",
                "score": 91.0,
                "risk_level": "low",
                "reasoning": "Ideal cold temperature suitability during winter and rich clay-loam structure.",
                "avg_duration_days": 120,
                "estimated_yield_per_acre": 18.0,
                "estimated_revenue_per_acre": 36000.0
            }
        ]
    }

    # Default fallback if soil not in dict
    soil_key = soil_type.lower() if soil_type.lower() in recommendations_db else "alluvial"
    crops = recommendations_db[soil_key]
    
    return {
        "recommended_crops": crops,
        "ai_reasoning": f"Based on {soil_type} soil in {district}, {state} during the {season} season, these crops provide optimal financial returns with sustainable water usage."
    }
