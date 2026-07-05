let pieChartInstance = null;
console.log("EcoVision AI Loaded Successfully");

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("reportForm");

    // -------------------------
    // IMAGE PREVIEW
    // -------------------------
    const imageInput = document.getElementById("imageInput");

    if (imageInput) {
        imageInput.addEventListener("change", function (e) {
            let file = e.target.files[0];
            let preview = document.getElementById("preview");

            if (file && preview) {
                preview.src = URL.createObjectURL(file);
                preview.style.display = "block";
            }
        });
    }

    // -------------------------
    // AI DETECTION
    // -------------------------
    window.detectWaste = async function () {

        let fileInput = document.getElementById("imageInput");
        let file = fileInput?.files[0];

        if (!file) {
            alert("Please upload an image first");
            return;
        }

        let formData = new FormData();
        formData.append("image", file);

        try {

            const response = await fetch("http://127.0.0.1:5000/detect", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

           let aiBox = document.getElementById("aiResult");
           aiBox.style.display = "block";
           aiBox.innerHTML = `
                <b>AI Prediction:</b> ${data.prediction}<br>
                <b>Confidence:</b> ${data.confidence}
           `;

            let typeSelect = document.getElementById("type");
            if (typeSelect) {
                typeSelect.value = data.prediction;
            }

        } catch (error) {
            console.error(error);
            alert("AI detection failed");
        }
    };

    // -------------------------
    // SUBMIT REPORT
    // -------------------------
    if (form) {

        form.addEventListener("submit", async function (e) {

            e.preventDefault();

            let location = document.getElementById("location").value;
            let type = document.getElementById("type").value;
            let severity = document.getElementById("severity")?.value || "Medium";

            try {

                const response = await fetch(
                    "http://127.0.0.1:5000/report",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            location: location,
                            waste_type: type,
                            severity: severity
                        })
                    }
                );

                const data = await response.json();

                alert("Complaint Submitted ✅ ID: " + data.complaint_id);

                form.reset();
                updateUI();

            } catch (error) {
                console.error(error);
                alert("Backend Connection Failed");
            }

        });

    }

    // -------------------------
    // DASHBOARD + ANALYTICS
    // -------------------------
    async function updateUI() {

        try {

            const response = await fetch("http://127.0.0.1:5000/complaints");
            const reports = await response.json();

            let table = document.getElementById("tableBody");

            if (table) {
                table.innerHTML = "";

                reports.forEach(r => {
                    table.innerHTML += `
                        <tr>
                            <td>${r.id}</td>
                            <td>${r.location}</td>
                            <td>${r.waste_type}</td>
                            <td>${r.severity}</td>
                            <td>${r.status}</td>
                        </tr>
                    `;
                });
            }

            let total = document.getElementById("total");
            if (total) {
                total.innerText = reports.length;
            }

            let counts = {
                Plastic: 0,
                Organic: 0,
                Paper: 0,
                Metal: 0
            };

            reports.forEach(r => {
                if (counts[r.waste_type] !== undefined) {
                    counts[r.waste_type]++;
                }
            });

            let ctx = document.getElementById("pieChart");

            if (ctx) {

                if (pieChartInstance) {
                    pieChartInstance.destroy();
                }

                pieChartInstance = new Chart(ctx, {
                    type: "pie",
                    data: {
                        labels: Object.keys(counts),
                        datasets: [{
                            data: Object.values(counts)
                        }]
                    }
                });
            }

        } catch (error) {
            console.error("Dashboard update failed:", error);
        }
    }

    updateUI();

});