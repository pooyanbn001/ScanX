
// دریافت ورودی کاربر
const barcodeText = document.getElementById("barcodeText");

// دریافت نوع بارکد
const barcodeType = document.getElementById("barcodeType");

// دریافت دکمه ساخت بارکد
const generateButton = document.getElementById("generateBarcode");

// محل نمایش نتیجه
const barcodeResult = document.getElementById("barcodeResult");

// دکمه دانلود
const downloadButton = document.getElementById("downloadBarcode");

// محل نمایش پیام
const barcodeMessage = document.getElementById("barcodeMessage");



const inputMessage = document.getElementById("inputMessage");

const typeMessage = document.getElementById("typeMessage");


function generateBarcode() {

    const text =barcodeText.value.trim();

    const type =barcodeType.value;


    inputMessage.textContent = "";
    typeMessage.textContent = "";




    if (text==="") {

        inputMessage.textContent="لطفاً یک مقدار وارد کنید.";

        barcodeResult.innerHTML="";
        barcodeResult.textContent="بارکد شما اینجا نمایش داده می‌شود.";

        return;

        
        
    }
    
    if (type==="EAN13" && !/^\d{12,13}$/.test(text)) {

        inputMessage.textContent="برای EAN-13 باید ۱۲ یا ۱۳ رقم وارد کنید.";
        barcodeResult.innerHTML="";

        return;
        
    }

    barcodeResult.innerHTML="";

    const svg =document.createElementNS(
         "http://www.w3.org/2000/svg",
        "svg"
    );
    barcodeResult.appendChild(svg);

    try{
        JsBarcode(svg,text,{
            format:type,
            lineColor:"#000000",
            background: "#ffffff",
            width: 2,
            height: 80,
            displayValue: true,
            fontSize: 16
        });
        // barcodeMessage.textContent =
        // "بارکد با موفقیت ساخته شد.";
    }catch(error){
        barcodeResult.innerHTML="";

        inputMessage.textContent =
        "ساخت بارکد ناموفق بود. اطلاعات را بررسی کنید.";

    }
    
    
}generateButton.addEventListener('click',generateBarcode);


//--------------------------------------------



function downloadBarcode() {

    
    const svg = barcodeResult.querySelector("svg");

    
    if (!svg) {

        barcodeMessage.textContent =
            "ابتدا یک بارکد بسازید.";

       

        return;
    }
    

    
    const svgData = new XMLSerializer().serializeToString(svg);

    const canvas = document.createElement("canvas");

    const context = canvas.getContext("2d");

    const image = new Image();

    const blob = new Blob(
        [svgData],
        { type: "image/svg+xml;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    image.onload = function() {

        canvas.width = image.width * 2;
        canvas.height = image.height * 2;

        context.fillStyle = "#ffffff";

        context.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        context.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
        );

        const link = document.createElement("a");

        link.download = "ScanX-Barcode.png";

        link.href = canvas.toDataURL("image/png");

        link.click();

        URL.revokeObjectURL(url);

    };

    image.onerror = function() {

        barcodeMessage.textContent =
            "خطا در دانلود بارکد.";

        URL.revokeObjectURL(url);

    };

    image.src = url;

}

downloadButton.addEventListener("click", downloadBarcode);

barcodeText.addEventListener("input", function() {

    barcodeMessage.textContent = "";

});
barcodeText.addEventListener("input", function() {

    inputMessage.textContent = "";
    typeMessage.textContent = "";

});
