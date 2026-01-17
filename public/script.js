async function uploadImage() {
    const fileInput = document.getElementById("image");
    if (!fileInput.files.length) {
        alert("Please select an image");
        return;
    }

    const formData = new FormData();
    formData.append("image", fileInput.files[0]);

    const res = await fetch("/upload", {
        method: "POST",
        body: formData
    });

    const data = await res.json();

    document.getElementById("output").value = data.text;

    // Update stats
    document.getElementById("words").innerText = data.stats.words;
    document.getElementById("sentences").innerText = data.stats.sentences;
    document.getElementById("characters").innerText = data.stats.characters;
    document.getElementById("avg").innerText = data.stats.avgWordLength;
}

async function downloadDoc() {
    const text = document.getElementById("output").value;

    if (!text.trim()) {
        alert("No text to download");
        return;
    }

    const res = await fetch("/download-docx", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
    });

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "ocr_output.docx";
    document.body.appendChild(a);
    a.click();
    a.remove();
}