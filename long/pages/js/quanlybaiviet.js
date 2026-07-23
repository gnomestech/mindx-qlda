let posts = JSON.parse(localStorage.getItem("posts")) || [
    {
        id:1,
        title:"Thông báo nghỉ lễ",
        content:"Sinh viên được nghỉ lễ 30/4 và 1/5 theo quy định.",
        author:"Admin",
        date:"29/04/2026"
    },
    {
        id:2,
        title:"Lịch thi cuối kỳ",
        content:"Lịch thi cuối kỳ sẽ bắt đầu từ ngày 20/07.",
        author:"Admin",
        date:"07/05/2026"
    }
];

localStorage.setItem("posts",JSON.stringify(posts));

const postTable=document.getElementById("postTable");

const modal=document.getElementById("modal");

const addBtn=document.getElementById("addBtn");
const saveBtn=document.getElementById("saveBtn");
const cancelBtn=document.getElementById("cancelBtn");
const closeBtn=document.getElementById("close");

const search=document.getElementById("search");

const title=document.getElementById("title");
const content=document.getElementById("content");
const author=document.getElementById("author");

const modalTitle=document.getElementById("modalTitle");

let editIndex=-1;

function showPosts(data=posts){

    postTable.innerHTML="";

    if(data.length===0){

        postTable.innerHTML=`
        <tr>
            <td colspan="5">
                Không có bài viết nào.
            </td>
        </tr>
        `;

        return;

    }

    data.forEach((post,index)=>{

        postTable.innerHTML+=`

        <tr>

            <td>${index+1}</td>

            <td>${post.title}</td>

            <td>${post.date}</td>

            <td>${post.author}</td>

            <td>

                <button
                class="edit"
                onclick="editPost(${post.id})">

                <i class="fa-solid fa-pen"></i>

                Sửa

                </button>

                <button
                class="delete"
                onclick="deletePost(${post.id})">

                <i class="fa-solid fa-trash"></i>

                Xóa

                </button>

            </td>

        </tr>

        `;

    });

}

showPosts();

addBtn.onclick=function(){

    modal.style.display="block";

    modalTitle.innerHTML="Thêm bài viết";

    title.value="";
    content.value="";
    author.value="";

    editIndex=-1;

}

closeBtn.onclick=function(){

    modal.style.display="none";

}

cancelBtn.onclick=function(){

    modal.style.display="none";

}

window.onclick=function(e){

    if(e.target===modal){

        modal.style.display="none";

    }

}

saveBtn.onclick=function(){

    if(

        title.value.trim()==="" ||

        content.value.trim()==="" ||

        author.value.trim()===""

    ){

        alert("Vui lòng nhập đầy đủ thông tin!");

        return;

    }

    if(editIndex===-1){

        posts.push({

            id:Date.now(),

            title:title.value.trim(),

            content:content.value.trim(),

            author:author.value.trim(),

            date:new Date().toLocaleDateString("vi-VN")

        });

    }

    else{

        posts[editIndex].title=title.value.trim();

        posts[editIndex].content=content.value.trim();

        posts[editIndex].author=author.value.trim();

    }

    localStorage.setItem("posts",JSON.stringify(posts));

    showPosts();

    modal.style.display="none";

}

function editPost(id){

    editIndex=posts.findIndex(post=>post.id===id);

    modal.style.display="block";

    modalTitle.innerHTML="Sửa bài viết";

    title.value=posts[editIndex].title;

    content.value=posts[editIndex].content;

    author.value=posts[editIndex].author;

}

function deletePost(id){

    if(confirm("Bạn có chắc muốn xóa bài viết này?")){

        posts=posts.filter(post=>post.id!==id);

        localStorage.setItem("posts",JSON.stringify(posts));

        showPosts();

    }

}

search.addEventListener("keyup",function(){

    let keyword=this.value.toLowerCase();

    let result=posts.filter(post=>

        post.title.toLowerCase().includes(keyword)

        ||

        post.author.toLowerCase().includes(keyword)

    );

    showPosts(result);

});