let posts = JSON.parse(localStorage.getItem("posts")) || [];
let reports = JSON.parse(localStorage.getItem("reports")) || [];

const totalPosts = document.getElementById("totalPosts");
const totalReports = document.getElementById("totalReports");
const pendingReports = document.getElementById("pendingReports");
const processingReports = document.getElementById("processingReports");
const doneReports = document.getElementById("doneReports");

const tablePosts = document.getElementById("tablePosts");
const tableReports = document.getElementById("tableReports");
const tablePending = document.getElementById("tablePending");
const tableProcessing = document.getElementById("tableProcessing");
const tableDone = document.getElementById("tableDone");

function loadDashboard(){

    posts = JSON.parse(localStorage.getItem("posts")) || [];
    reports = JSON.parse(localStorage.getItem("reports")) || [];

    let pending = reports.filter(report => report.status === "Chưa xử lý");
    let processing = reports.filter(report => report.status === "Đang xử lý");
    let done = reports.filter(report => report.status === "Đã xử lý");

    totalPosts.innerHTML = posts.length;
    totalReports.innerHTML = reports.length;
    pendingReports.innerHTML = pending.length;
    processingReports.innerHTML = processing.length;
    doneReports.innerHTML = done.length;

    tablePosts.innerHTML = posts.length;
    tableReports.innerHTML = reports.length;
    tablePending.innerHTML = pending.length;
    tableProcessing.innerHTML = processing.length;
    tableDone.innerHTML = done.length;

}

loadDashboard();

window.addEventListener("focus", loadDashboard);

setInterval(loadDashboard,1000);