console.log("EcoVision AI Loaded Successfully");

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("reportForm");

    // -------------------------
    // 1. SUBMIT REPORT
    // -------------------------
    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            let location = document.getElementById("location").value;
            let type = document.getElementById("type").value;

            let reports = JSON.parse(localStorage.getItem("reports")) || [];

            reports.push({
                id: Date.now(),
                location: location,
                type: type
            });

            localStorage.setItem("reports", JSON.stringify(reports));

            alert("Complaint Submitted Successfully ✅");

            form.reset();

            updateUI();
        });
    }

    // -------------------------
    // 2. UPDATE DASHBOARD + ANALYTICS
    // -------------------------
    function updateUI() {

        let reports = JSON.parse(localStorage.getItem("reports")) || [];

        // DASHBOARD TABLE
        let table = document.getElementById("tableBody");

        if (table) {
            table.innerHTML = "";

            reports.forEach(r => {
                table.innerHTML += `
                    <tr>
                        <td>${r.id}</td>
                        <td>${r.location}</td>
                        <td>${r.type}</td>
                    </tr>
                `;
            });
        }

        // ANALYTICS TOTAL
        let total = document.getElementById("total");
        if (total) {
            total.innerText = reports.length;
        }

        // COUNT TYPES
        let counts = {
            Plastic: 0,
            Organic: 0,
            Paper: 0,
            Metal: 0
        };

        reports.forEach(r => {
            if (counts[r.type] !== undefined) {
                counts[r.type]++;
            }
        });

        // PIE CHART
        let ctx = document.getElementById("pieChart");

        if (ctx) {
            new Chart(ctx, {
                type: "pie",
                data: {
                    labels: Object.keys(counts),
                    datasets: [{
                        data: Object.values(counts)
                    }]
                }
            });
        }
    }

    // -------------------------
    // 3. RUN ON LOAD
    // -------------------------
    updateUI();

});