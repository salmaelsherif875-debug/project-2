const video = document.getElementById('webcam');
const captureBtn = document.getElementById('capture-btn');
const statusText = document.getElementById('status-text');
const scanLine = document.getElementById('scan-line');
const resultCard = document.getElementById('result-card');

let model;

// قاعدة بيانات المواد والتعليمات
const wasteMap = {
    'bottle': {
        name: 'زجاجة بلاستيك/زجاج',
        canRecycle: true,
        info: 'تأكد من إفراغها وغسلها قبل وضعها في سلة التدوير.'
    },
    'can': {
        name: 'علبة معدنية',
        canRecycle: true,
        info: 'المعادن قابلة للتدوير بنسبة 100%. يفضل ضغط العلبة لتوفير مساحة.'
    },
    'paper': {
        name: 'ورق / كرتون',
        canRecycle: true,
        info: 'يجب أن يكون الورق جافاً وغير ملوث ببقايا الطعام (مثل كرتونة البيتزا).'
    },
    'cup': {
        name: 'كوب',
        canRecycle: false,
        info: 'الأكواب الورقية غالباً مبطنة بالبلاستيك، يفضل وضعها في القمامة العادية.'
    },
    'bag': {
        name: 'كيس بلاستيك',
        canRecycle: false,
        info: 'الأكياس الخفيفة تسبب مشاكل للمصانع، يفضل استخدام أكياس قماشية.'
    },
    'electronic': {
        name: 'جهاز إلكتروني',
        canRecycle: false,
        info: 'نفايات خطرة! يجب تسليمها لنقطة تجميع مخلفات إلكترونية.'
    }
};

// 1. تشغيل التطبيق
async function init() {
    try {
        statusText.innerText = "جاري تحميل الموديل...";
        model = await mobilenet.load();

        statusText.innerText = "جاري تشغيل الكاميرا...";
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment'
            },
            audio: false
        });
        video.srcObject = stream;

        statusText.innerText = "جاهز للفحص";
        captureBtn.disabled = false;
    } catch (err) {
        statusText.innerText = "خطأ: تأكد من إعطاء صلاحية الكاميرا";
        console.error(err);
    }
}

// 2. عملية الفحص
captureBtn.addEventListener('click', async () => {
    // إظهار تأثير الماسح
    scanLine.style.display = 'block';
    captureBtn.disabled = true;
    statusText.innerText = "جاري التحليل...";

    // التقاط صورة من الفيديو وتحليلها
    const predictions = await model.classify(video);

    // إيقاف التأثيرات
    scanLine.style.display = 'none';
    showResults(predictions);
});

// 3. عرض النتائج وترجمتها
function showResults(predictions) {
    const topResult = predictions[0];
    const label = topResult.className.toLowerCase();
    const confidence = Math.round(topResult.probability * 100);

    // البحث في القاموس
    let foundMatch = null;
    for (let key in wasteMap) {
        if (label.includes(key)) {
            foundMatch = wasteMap[key];
            break;
        }
    }

   let model;
const video = document.getElementById('webcam');
const statusText = document.getElementById('status-text');
const startBtn = document.getElementById('start-btn');
const scanBtn = document.getElementById('scan-btn');
const placeholder = document.getElementById('placeholder');
const resultBox = document.getElementById('result-box');

// قاعدة البيانات
const wasteDb = {
    'bottle': { name: 'زجاجة (بلاستيك/زجاج)', recycle: true, info: 'اغسلها جيداً وضعها في حاوية إعادة التدوير.' },
    'can': { name: 'علبة معدنية (كانز)', recycle: true, info: 'اضغط العلبة لتوفير مساحة، هي قابلة للتدوير للأبد.' },
    'paper': { name: 'ورق / كرتون', recycle: true, info: 'تأكد أنها خالية من الزيوت وبقايا الطعام.' },
    'cup': { name: 'كوب ورقي/بلاستيكي', recycle: false, info: 'غالباً ما تكون مختلطة المواد، ضعها في القمامة العادية.' },
    'bag': { name: 'كيس بلاستيك', recycle: false, info: 'يصعب تدويرها محلياً، حاول تقليل استخدامها مستقبلاً.' }
};

// تحميل الذكاء الاصطناعي
async function loadModel() {
    statusText.innerText = "جاري تحميل محرك الذكاء الاصطناعي...";
    model = await mobilenet.load();
    statusText.innerText = "المحرك جاهز! اضغط ابدأ";
}

loadModel();

// بدء الكاميرا
startBtn.addEventListener('click', async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = stream;
        video.classList.remove('hidden');
        placeholder.classList.add('hidden');
        startBtn.classList.add('hidden');
        scanBtn.classList.remove('hidden');
    } catch (err) {
        alert("عذراً، لا يمكن الوصول للكاميرا. تأكد من استخدام HTTPS أو ارفع صورة.");
    }
});

// فحص الصورة
scanBtn.addEventListener('click', async () => {
    document.getElementById('scan-line').style.display = 'block';
    const predictions = await model.classify(video);
    displayResults(predictions);
    document.getElementById('scan-line').style.display = 'none';
});

// رفع صورة يدوياً
document.getElementById('file-upload').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const img = document.getElementById('image-preview');
    img.src = URL.createObjectURL(file);
    img.classList.remove('hidden');
    video.classList.add('hidden');
    placeholder.classList.add('hidden');
    
    img.onload = async () => {
        const predictions = await model.classify(img);
        displayResults(predictions);
    };
});

function displayResults(predictions) {
    const top = predictions[0].className.toLowerCase();
    resultBox.classList.remove('hidden');
    
    let match = Object.keys(wasteDb).find(k => top.includes(k));
    
    if (match) {
        const data = wasteDb[match];
        document.getElementById('item-name').innerText = data.name;
        document.getElementById('item-info').innerText = data.info;
        const badge = document.getElementById('recycle-badge');
        badge.innerText = data.recycle ? "قابلة للتدوير" : "غير قابلة للتدوير";
        badge.style.background = data.recycle ? "#dcfce7" : "#fee2e2";
        badge.style.color = data.recycle ? "#166534" : "#991b1b";
    } else {
        document.getElementById('item-name').innerText = "مادة غير معروفة";
        document.getElementById('item-info').innerText = "لم أتعرف على نوع القمامة بدقة، جرب تقريب الكاميرا.";
    }
}
