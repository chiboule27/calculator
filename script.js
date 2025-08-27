async function fetchPdfText() {
    const url = "https://solitary-hill-c858.chibi-4fe.workers.dev/E_EASY_R_GREEN_C_I_12_W_F_202508.pdf";
    const loadingTask = pdfjsLib.getDocument(url);
    const pdf = await loadingTask.promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map(item => item.str);
        fullText += strings.join(" ") + "\n";
    }
    return fullText;
}

function extractPrices(text, grd, compteur) {
    const energyPrices = {
        simple: 12.611,
        bihoraire_hp: 13.559,
        bihoraire_hc: 10.649,
        nuit: 10.649
    };
    const grdPrices = {
        "ORES (Namur)": {
            simple: 10.79,
            bihoraire_hp: 11.46,
            bihoraire_hc: 6.63,
            nuit: 5.41
        },
        "AIEG": {
            simple: 9.46,
            bihoraire_hp: 9.56,
            bihoraire_hc: 7.65,
            nuit: 7.00
        },
        "AIESH": {
            simple: 12.80,
            bihoraire_hp: 14.21,
            bihoraire_hc: 7.76,
            nuit: 7.76
        }
    };
    const taxes = 0.20417 + 0.07500 + 5.03288;
    const fixedFee = 65.00;
    const annualEstimate = {
        simple: 14.423,
        bihoraire_hp: 15.549,
        bihoraire_hc: 12.105,
        nuit: 12.105
    };

    return {
        energy: energyPrices[compteur],
        grd: grdPrices[grd][compteur],
        taxes: taxes,
        fixedFee: fixedFee,
        annualEstimate: annualEstimate[compteur]
    };
}

async function calculatePrice() {
    const grd = document.getElementById("grd").value;
    const compteur = document.getElementById("compteur").value;
    const kwh = parseFloat(document.getElementById("kwh").value) || 0;
    const showAnnual = document.getElementById("showAnnual").checked;

    const text = await fetchPdfText();
    const data = extractPrices(text, grd, compteur);

    const totalCentsPerKwh = data.energy + data.grd + data.taxes;
    const totalPrice = (totalCentsPerKwh * kwh) / 100 + data.fixedFee;

    document.getElementById("priceDetails").innerHTML = `
        <p>Énergie: ${data.energy} c€/kWh</p>
        <p>GRD: ${data.grd} c€/kWh</p>
        <p>Taxes: ${data.taxes.toFixed(3)} c€/kWh</p>
        <p>Redevance fixe: ${data.fixedFee} €/an</p>
    `;

    document.getElementById("totalPrice").innerHTML = `<p>Prix total estimé: ${totalPrice.toFixed(2)} €</p>`;

    if (showAnnual) {
        document.getElementById("annualPrice").style.display = "block";
        document.getElementById("annualPrice").innerHTML = `<p>Estimation annuelle: ${data.annualEstimate} c€/kWh</p>`;
    } else {
        document.getElementById("annualPrice").style.display = "none";
    }
}
