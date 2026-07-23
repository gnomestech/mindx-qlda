const report =
JSON.parse(
localStorage.getItem("selectedReport")
);

if(report){

    document.getElementById("reportId")
    .textContent =
    "Mã báo cáo: " + report.id;

    document.getElementById("reportDate")
    .textContent =
    "Ngày gửi: " + report.date;

    document.getElementById("reporter")
    .textContent =
    report.reporter;

    document.getElementById("detail")
    .textContent =
    report.detail;

const status = document.getElementById("status");

status.textContent = report.status;
status.classList.add(report.className);

    document.getElementById("reply")
    .textContent =
    report.reply;
}

document.getElementById("backBtn")
.addEventListener("click",()=>{
    window.location.href =
    "theo_doi_bao_cao.html";
});