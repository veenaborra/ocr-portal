
async function uploadImage() {
    const btn = document.getElementById("extractBtn");
const spinner = document.getElementById("extractSpinner");

btn.disabled = true;
spinner.classList.remove("d-none");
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
    btn.disabled = false;
spinner.classList.add("d-none");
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
function colorResult(value,word){

if(value==="Correct"){
return `<span class="correct-text">${word?word:value}</span>`;
}

return `<span class="wrong-text">${word?word:value}</span>`;

}


async function checkSpelling() {
    const btn = document.getElementById("spellBtn");
const spinner = document.getElementById("spellSpinner");

btn.disabled = true;
spinner.classList.remove("d-none");

    const text = document.getElementById("output").value;

    if (!text.trim()) {
        alert("No text to check");
        return;
    }

    const res = await fetch("/spellcheck", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
    });

    const results = await res.json();

    const table = document.getElementById("resultTable");

    table.innerHTML = "";

    results.forEach(r => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${r.word}</td>
            <td>${renderSegments(r.segments)}</td>
            <td>${colorResult(r.hamming,r.word)}</td>
<td>${colorResult(r.lcs,r.word)}</td>
<td>${colorResult(r.levenshtein,r.word)}</td>
<td>${colorResult(r.jaro,r.word)}</td>
<td>${colorResult(r.benchmark)}</td>
        `;

        table.appendChild(row);

    });
btn.disabled = false;
spinner.classList.add("d-none");
}


function renderSegments(segments){

if(!segments) return "-";

return segments.map(seg => {

if(seg.correct){
return `<span class="correct">${seg.text}</span>`;
}

return `<span class="wrong">${seg.text}</span>`;

}).join("");

}