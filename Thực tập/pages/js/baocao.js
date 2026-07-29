let reports = JSON.parse(localStorage.getItem("reports")) || [];

const reportTable = document.getElementById("reportTable");
const search = document.getElementById("search");

const modal = document.getElementById("modal");
const closeBtn = document.getElementById("close");
const cancelBtn = document.getElementById("cancelBtn");

const fullname = document.getElementById("fullname");
const className = document.getElementById("className");
const email = document.getElementById("email");
const locationInput = document.getElementById("location");
const dateInput = document.getElementById("date");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");

const statusText = document.getElementById("statusText");
const statusSelect = document.getElementById("statusSelect");

const editBtn = document.getElementById("editBtn");
const saveBtn = document.getElementById("saveBtn");

let currentIndex = -1;

showReports();

function showReports(data = reports){

    reportTable.innerHTML = "";

    if(data.length === 0){

        reportTable.innerHTML = `
        <tr>
            <td colspan="7">Chưa có báo cáo nào.</td>
        </tr>
        `;

        return;

    }

    data.forEach((report,index)=>{

        let color = "red";

        if(report.status === "Đang xử lý"){

            color = "yellow";

        }

        else if(report.status === "Đã xử lý"){

            color = "green";

        }

        reportTable.innerHTML += `

        <tr>

            <td>${index+1}</td>

            <td>${report.title}</td>

            <td>${report.sender}</td>

            <td>${report.category}</td>

            <td>BC${String(report.id).padStart(3,"0")}</td>

            <td>

                <span class="${color}">

                    ${report.status}

                </span>

            </td>

            <td>

                <button
                class="view"
                onclick="viewReport(${index})">

                    <i class="fa-solid fa-eye"></i>

                    Xem

                </button>

                <button
                class="delete"
                onclick="deleteReport(${index})">

                    <i class="fa-solid fa-trash"></i>

                    Xóa

                </button>

            </td>

        </tr>

        `;

    });

}

function viewReport(index){

    currentIndex = index;

    let report = reports[index];

    fullname.value = report.sender;

    className.value = report.category;

    email.value = "BC" + String(report.id).padStart(3,"0");

    locationInput.value = report.status;

    dateInput.value = report.id;

    titleInput.value = report.title;

    contentInput.value = report.content;

    statusText.textContent = report.status;

    statusSelect.value = report.status;

    statusText.style.display = "inline-block";

    statusSelect.style.display = "none";

    editBtn.style.display = "inline-block";

    saveBtn.style.display = "none";

    modal.style.display = "block";

}

editBtn.onclick = function(){

    statusText.style.display = "none";

    statusSelect.style.display = "block";

    editBtn.style.display = "none";

    saveBtn.style.display = "inline-block";

}

saveBtn.onclick = function(){

    reports[currentIndex].status = statusSelect.value;

    localStorage.setItem(

        "reports",

        JSON.stringify(reports)

    );

    showReports();

    modal.style.display = "none";

}

function deleteReport(index){

    if(confirm("Bạn có chắc muốn xóa báo cáo này?")){

        reports.splice(index,1);

        localStorage.setItem(

            "reports",

            JSON.stringify(reports)

        );

        showReports();

    }

}

search.addEventListener("keyup",function(){

    let keyword = this.value.toLowerCase();

    let result = reports.filter(report=>

        report.title.toLowerCase().includes(keyword) ||

        report.sender.toLowerCase().includes(keyword) ||

        report.category.toLowerCase().includes(keyword)

    );

    showReports(result);

});

closeBtn.onclick = function(){

    modal.style.display = "none";

}

cancelBtn.onclick = function(){

    modal.style.display = "none";

}

window.onclick = function(e){

    if(e.target === modal){

        modal.style.display = "none";

    }

}