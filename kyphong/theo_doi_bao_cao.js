const reports = [
{
    id:"RP001",
    title:"Lỗi đăng nhập tài khoản",
    date:"10/07/2026",
    status:"Chờ xử lý",
    className:"waiting",
    reporter:"Nguyễn Văn A",
    detail:"Không thể đăng nhập vào hệ thống.",
    reply:"Báo cáo đã được tiếp nhận."
},
{
    id:"RP002",
    title:"Không nhận được OTP",
    date:"09/07/2026",
    status:"Đang xử lý",
    className:"processing",
    reporter:"Trần Văn B",
    detail:"OTP không gửi về điện thoại.",
    reply:"Đang kiểm tra hệ thống OTP."
},
{
    id:"RP003",
    title:"Lỗi giao diện",
    date:"08/07/2026",
    status:"Hoàn thành",
    className:"done",
    reporter:"Lê Văn C",
    detail:"Giao diện bị vỡ trên điện thoại.",
    reply:"Đã sửa lỗi thành công."
}
];

const table = document.getElementById("reportTable");
const search = document.getElementById("searchInput");

function render(data){

    table.innerHTML="";

    data.forEach(report=>{

        const row=document.createElement("tr");

        row.innerHTML=`
            <td>${report.date}</td>
            <td>${report.title}</td>

            <td>
                <span class="status ${report.className}">
                    ${report.status}
                </span>
            </td>

            <td>
                <button class="view-btn">
                    Xem chi tiết
                </button>
            </td>
        `;

        row.querySelector(".view-btn")
        .addEventListener("click",()=>{

            localStorage.setItem(
                "selectedReport",
                JSON.stringify(report)
            );

            window.location.href =
            "chi_tiet_bao_cao.html";
        });

        table.appendChild(row);
    });
}

render(reports);

search.addEventListener("input", () => {

    const keyword = search.value.toLowerCase().trim();

    if(keyword === ""){
        render(reports);
        return;
    }

    const result = reports.filter(report =>
        report.title.toLowerCase().includes(keyword) ||
        report.id.toLowerCase().includes(keyword)
    );

    render(result);

});