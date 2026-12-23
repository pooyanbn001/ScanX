// عناصر HTML
const qrReader = document.getElementById("qr-reader");

const startButton = document.getElementById("startScanner");
const stopButton = document.getElementById("stopScanner");

const scannerMessage = document.getElementById("scannerMessage");
const scanStatus = document.getElementById("scanStatus");
const scannedWebsite = document.getElementById("scannedWebsite");

// متغیرهای اسکنر
let scannerInstance = null;
let scannerRunning = false;
let scannerStarting = false;
let hasScanned = false;


// شروع اسکن
async function startScanner() {

    if (typeof Html5Qrcode === "undefined") {
        scannerMessage.textContent = "کتابخانه اسکنر بارگذاری نشده است.";
        return;
    }

    if (scannerRunning || scannerStarting) {
        return;
    }

    scannerStarting = true;
    hasScanned = false;

    qrReader.classList.remove("scan-success");

    scanStatus.textContent = "";
    scannedWebsite.textContent = "";

    startButton.disabled = true;
    stopButton.disabled = true;

    scannerMessage.textContent = "در حال روشن کردن دوربین...";

    try {

        // دریافت دوربین‌های موجود
        const cameras = await Html5Qrcode.getCameras();

        if (!cameras || cameras.length === 0) {
            throw new Error("No camera found");
        }

        // انتخاب دوربین پشت گوشی
        const backCamera = cameras.find(camera =>
            /back|rear|environment|پشت/i.test(camera.label)
        );

        const cameraId = backCamera
            ? backCamera.id
            : cameras[0].id;

        // ساخت اسکنر
        scannerInstance = new Html5Qrcode("qr-reader");

        // روشن کردن دوربین
        await scannerInstance.start(

            cameraId,

            {
                fps: 10,
                qrbox: {
                    width: 250,
                    height: 180
                }
            },

            handleScan,

            function(error) {
                // خطاهای معمول هنگام پیدا نکردن بارکد
            }

        );

        scannerRunning = true;

        scannerMessage.textContent =
            "دوربین فعال است. بارکد را مقابل دوربین بگیر.";

        stopButton.disabled = false;

    } catch (error) {

        console.error("Scanner error:", error);

        scannerMessage.textContent =
            "دوربین فعال نشد. دسترسی دوربین را بررسی کن.";

        startButton.disabled = false;

    } finally {

        scannerStarting = false;

    }

}


// بررسی بارکد شناسایی‌شده
async function handleScan(decodedText) {

    if (hasScanned) {
        return;
    }

    const text = decodedText.trim();

    let url;

    try {

        let address = null;

        // لینک دارای HTTP یا HTTPS
        if (/^https?:\/\//i.test(text)) {

            address = text;

        }

        // لینک دارای www
        else if (
            /^www\.[^\s]+\.[a-z]{2,}(?:[/:?#][^\s]*)?$/i.test(text)
        ) {

            address = "https://" + text;

        }

        // متن یا عدد معمولی نادیده گرفته شود
        if (!address) {
            return;
        }

        url = new URL(address);

        // فقط لینک‌های HTTP و HTTPS مجاز هستند
        if (
            url.protocol !== "https:" &&
            url.protocol !== "http:"
        ) {
            return;
        }

        if (!url.hostname.includes(".")) {
            return;
        }

    } catch (error) {

        return;

    }

    // جلوگیری از اسکن مجدد
    hasScanned = true;

    // سبز شدن کادر دوربین
    qrReader.classList.add("scan-success");

    // نمایش پیام موفقیت
    scanStatus.textContent =
        "✓ بارکد با موفقیت شناسایی شد";

    // نمایش نام سایت
    scannedWebsite.textContent = url.hostname;

    scannerMessage.textContent =
        "در حال باز کردن سایت...";

    startButton.disabled = true;
    stopButton.disabled = true;

    // توقف دوربین
    try {

        if (scannerInstance && scannerRunning) {

            await scannerInstance.stop();

            scannerRunning = false;

        }

    } catch (error) {

        console.error("Stop camera error:", error);

    }

    // باز شدن خودکار سایت بعد از ۱.۵ ثانیه
    setTimeout(function() {

        window.location.href = url.href;

    }, 1500);

}


// توقف اسکن
async function stopScanner() {

    if (!scannerInstance || !scannerRunning) {
        return;
    }

    try {

        await scannerInstance.stop();

        scannerRunning = false;

        await scannerInstance.clear();

        scannerMessage.textContent =
            "دوربین متوقف شد.";

        startButton.disabled = false;
        stopButton.disabled = true;

    } catch (error) {

        console.error("Stop error:", error);

        scannerMessage.textContent =
            "توقف دوربین با خطا مواجه شد.";

    }

}


// اتصال دکمه شروع اسکن
startButton.addEventListener("click", startScanner);


// اتصال دکمه توقف اسکن
stopButton.addEventListener("click", stopScanner);









