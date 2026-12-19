const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const message = document.getElementById("message");
const historyList = document.getElementById("historyList");

// قراءة عمليات البحث المحفوظة
let searchHistory = JSON.parse(
    localStorage.getItem("weatherHistory")
) || [];

// وصف حالة الطقس
function getWeatherDescription(code) {
    const descriptions = {
        0: "سماء صافية ☀️",
        1: "صحو غالباً 🌤️",
        2: "غائم جزئياً ⛅",
        3: "غائم ☁️",
        45: "ضباب 🌫️",
        48: "ضباب متجمد 🌫️",
        51: "رذاذ خفيف 🌦️",
        53: "رذاذ متوسط 🌦️",
        55: "رذاذ كثيف 🌧️",
        61: "أمطار خفيفة 🌧️",
        63: "أمطار متوسطة 🌧️",
        65: "أمطار غزيرة 🌧️",
        71: "ثلوج خفيفة ❄️",
        73: "ثلوج متوسطة ❄️",
        75: "ثلوج كثيفة ❄️",
        80: "زخات مطر 🌧️",
        95: "عواصف رعدية ⛈️"
    };

    return descriptions[code] || "حالة طقس غير معروفة";
}

// البحث عن المدينة
async function searchWeather(city) {
    if (!city.trim()) {
        message.textContent = "يرجى كتابة اسم المدينة أولاً";
        return;
    }

    message.textContent = "جاري البحث عن الطقس...";
    weatherResult.innerHTML = "";

    try {
        // جلب إحداثيات المدينة
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("تعذر الاتصال بالخادم");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("لم يتم العثور على المدينة");
        }

        const location = geoData.results[0];

        // جلب بيانات الطقس
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("تعذر جلب بيانات الطقس");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // عرض النتائج
        message.textContent = "";

        weatherResult.innerHTML = `
            <div class="weather-card">
                <h2>${location.name}${location.country ? ", " + location.country : ""}</h2>

                <div class="temperature">
                    ${current.temperature_2m} °C
                </div>

                <h3>${getWeatherDescription(current.weather_code)}</h3>

                <div class="details">
                    <div class="detail">
                        درجة الحرارة المحسوسة:
                        <br>
                        ${current.apparent_temperature} °C
                    </div>

                    <div class="detail">
                        الرطوبة:
                        <br>
                        ${current.relative_humidity_2m} %
                    </div>

                    <div class="detail">
                        سرعة الرياح:
                        <br>
                        ${current.wind_speed_10m} كم/ساعة
                    </div>

                    <div class="detail">
                        وقت التحديث:
                        <br>
                        ${current.time.replace("T", " ")}
                    </div>
                </div>
            </div>
        `;

        // حفظ المدينة في سجل البحث
        saveSearch(location.name);

    } catch (error) {
        message.textContent = error.message;
    }
}

// حفظ عمليات البحث في localStorage
function saveSearch(city) {
    searchHistory = searchHistory.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    searchHistory.unshift(city);

    // الاحتفاظ بآخر 5 عمليات بحث
    searchHistory = searchHistory.slice(0, 5);

    localStorage.setItem(
        "weatherHistory",
        JSON.stringify(searchHistory)
    );

    displayHistory();
}

// عرض سجل البحث
function displayHistory() {
    historyList.innerHTML = "";

    searchHistory.forEach(city => {
        const button = document.createElement("button");

        button.className = "history-item";
        button.textContent = city;

        button.addEventListener("click", () => {
            cityInput.value = city;
            searchWeather(city);
        });

        historyList.appendChild(button);
    });
}

// تنفيذ البحث عند الضغط على الزر
searchBtn.addEventListener("click", () => {
    searchWeather(cityInput.value);
});

// البحث عند الضغط على Enter
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchWeather(cityInput.value);
    }
});

// عرض عمليات البحث المحفوظة عند فتح الصفحة
displayHistory();