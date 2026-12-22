import sys
import os
import asyncio
import io
import httpx

if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))
from app.main import app

async def run_tests():
    print("=" * 60)
    print("🌾 KISANSATHI BACKEND API VERIFICATION SUITE")
    print("=" * 60)

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Health
        res = await client.get("/health")
        assert res.status_code == 200, f"Health check failed: {res.text}"
        print(f"✅ 1. GET /health -> Status 200: {res.json()}")

        # 2. Crops
        res = await client.get("/api/v1/prices/crops")
        assert res.status_code == 200
        crops = res.json()
        print(f"✅ 2. GET /prices/crops -> Status 200: Found {len(crops)} crops")
        print(f"      Sample: {crops[0]['emoji']} {crops[0]['name_hi']} ({crops[0]['name_en']})")

        # 3. Prices
        res = await client.get("/api/v1/prices?crop_hi=गेहूँ&district=Ballia")
        assert res.status_code == 200
        pdata = res.json()
        print(f"✅ 3. GET /prices -> Status 200: Total Mandis: {pdata.get('total_mandis')}")
        if pdata.get("prices"):
            p0 = pdata["prices"][0]
            print(f"      Sample: {p0['mandi_name']} -> ₹{p0['modal_price']}/quintal")

        # 4. Trend
        res = await client.get("/api/v1/prices/trend?crop_id=1&mandi_id=1&days=30")
        assert res.status_code == 200
        tdata = res.json()
        print(f"✅ 4. GET /prices/trend -> Status 200: {len(tdata.get('data', []))} data points for 30-day chart")

        # 5. Best Mandi Recommendation
        res = await client.get("/api/v1/prices/best-mandi?crop_id=1&lat=25.75&lng=84.16")
        assert res.status_code == 200
        bm = res.json()
        print(f"✅ 5. GET /prices/best-mandi -> Status 200: {len(bm.get('ranked_mandis', []))} mandis ranked")
        if bm.get("ranked_mandis"):
            top = bm["ranked_mandis"][0]
            print(f"      ⭐ Best Mandi: {top['mandi_name']} @ ₹{top['modal_price']} (~{top['distance_km']} km)")

        # 6. Weather
        res = await client.get("/api/v1/weather?lat=25.75&lng=84.16&district=Ballia")
        assert res.status_code == 200
        wdata = res.json()
        print(f"✅ 6. GET /weather -> Status 200: 5-Day Forecast Days: {len(wdata.get('forecast', []))}")
        print(f"      Farming Tip: {wdata.get('farming_tip')[:50]}...")

        # 7. Advisory Topics
        res = await client.get("/api/v1/advisory/topics")
        assert res.status_code == 200
        topics = res.json()
        print(f"✅ 7. GET /advisory/topics -> Status 200: {len(topics)} quick Hindi topics")

        # 8. Advisory Ask with Safety Guardrail check
        res = await client.post("/api/v1/advisory/ask", json={"question": "कीटनाशक दवाई कितनी मात्रा में छिड़कें?"})
        assert res.status_code == 200
        adv = res.json()
        print(f"✅ 8. POST /advisory/ask -> Status 200 [Safety Guardrail Active: {adv.get('source') == 'safety_filter'}]")
        print(f"      AI Response: {adv.get('answer')[:70]}...")

        # 9. Send OTP
        res = await client.post("/api/v1/auth/send-otp", json={"mobile": "9876543210"})
        assert res.status_code == 200
        print(f"✅ 9. POST /auth/send-otp -> Status 200: {res.json()['message']}")

        # 10. Verify OTP
        res = await client.post("/api/v1/auth/verify-otp", json={"mobile": "9876543210", "otp": "123456"})
        assert res.status_code == 200
        auth_data = res.json()
        token = auth_data.get("access_token")
        print(f"✅ 10. POST /auth/verify-otp -> Status 200: Token issued successfully (User ID: {auth_data['user']['id']})")

        # 11. Protected Route: Onboard Profile
        headers = {"Authorization": f"Bearer {token}"}
        res = await client.post(
            "/api/v1/auth/onboard",
            headers=headers,
            json={
                "name": "रामलाल यादव",
                "district": "Ballia",
                "village": "बैरिया",
                "language": "hindi",
                "crop_ids": [1, 2, 3],
            },
        )
        assert res.status_code == 200
        print(f"✅ 11. POST /auth/onboard (Protected) -> Status 200: Farmer profile updated for {res.json()['user']['name']}")

        # 12. Create Price Alert
        res = await client.post(
            "/api/v1/alerts/price",
            headers=headers,
            json={"crop_id": 1, "target_price": 2250, "direction": "above"},
        )
        assert res.status_code == 200
        print(f"✅ 12. POST /alerts/price (Protected) -> Status 200: {res.json()['message']}")

        # 13. List My Alerts
        res = await client.get("/api/v1/alerts", headers=headers)
        assert res.status_code == 200
        alerts = res.json()
        print(f"✅ 13. GET /alerts (Protected) -> Status 200: {len(alerts)} alerts active")

        # 14. Admin Stats
        res = await client.get("/api/v1/admin/stats")
        assert res.status_code == 200
        stats = res.json()
        print(f"✅ 14. GET /admin/stats -> Status 200: Total Farmers: {stats['total_farmers']}, Prices Tracked: {stats['prices_updated']}")

    print("=" * 60)
    print("🎉 ALL 14 BACKEND TESTS PASSED WITH 100% SUCCESS!")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_tests())

