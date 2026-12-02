
// =====================================
// 1. ANIMASI GAMBAR HATI
// =====================================

const image = document.getElementById("floating-image");

let position = 0;
let direction = -1;

function animateImage() {
    position += direction * 0.5;

    if (position <= -20) {
        direction = 1;
    }

    if (position >= 0) {
        direction = -1;
    }

    image.style.transform = `translateY(${position}px)`;

    requestAnimationFrame(animateImage);
}

animateImage();


// =====================================
// 2. SUPABASE CONNECTION
// =====================================

const SUPABASE_URL =
    "https://ywqykskhxpymbmjihnkg.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_elTfOXUjfpJc-Sy7Wv40yg_GauYRbwl";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// =====================================
// 3. UPDATE HEART RATE
// =====================================

async function updateBPM() {

    const bpmElement = document.getElementById("bpm-value");

    const { data, error } = await supabaseClient
        .from("sensor_data")
        .select("bpm")
        .order("created_at", { ascending: false })
        .limit(1);

    if (error) {
        console.error("BPM Error:", error.message);
        return;
    }

    if (data && data.length > 0 && data[0].bpm !== null) {

        const bpm = Math.round(Number(data[0].bpm));

        if (Number.isFinite(bpm)) {
            bpmElement.textContent = bpm;
            console.log("Latest BPM:", bpm);
        }
    }
}


// =====================================
// 4. AUTOMATIC REFRESH
// =====================================

updateBPM();

setInterval(updateBPM, 1500);
