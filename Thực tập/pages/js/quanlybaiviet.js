let posts = JSON.parse(localStorage.getItem("posts")) || [];

const postTable = document.getElementById("postTable");
const search = document.getElementById("search");

const modal = document.getElementById("modal");
const close = document.getElementById("close");
const cancelBtn = document.getElementById("cancelBtn");
const saveBtn = document.getElementById("saveBtn");

const editTitle = document.getElementById("editTitle");
const editAuthor = document.getElementById("editAuthor");
const editContent = document.getElementById("editContent");
const editImage = document.getElementById("editImage");
const previewImage = document.getElementById("previewImage");

let currentIndex = -1;

showPosts();

function showPosts(data = posts) {

    postTable.innerHTML = "";

    if (data.length == 0) {

        postTable.innerHTML = `
            <tr>
                <td colspan="6">Chưa có bài viết nào.</td>
            </tr>
        `;

        return;
    }

    data.forEach((post, index) => {

        postTable.innerHTML += `

        <tr>

            <td>${index + 1}</td>

            <td>

                <img
                src="${post.image}"
                class="post-image">

            </td>

            <td>${post.title}</td>

            <td>${post.author}</td>

            <td>${post.date}</td>

            <td>

                <button
                class="edit"
                onclick="editPost(${index})">

                    <i class="fa-solid fa-pen"></i>

                    Sửa

                </button>

                <button
                class="delete"
                onclick="deletePost(${index})">

                    <i class="fa-solid fa-trash"></i>

                    Xóa

                </button>

            </td>

        </tr>

        `;

    });

}

function editPost(index){

    currentIndex = index;

    editTitle.value = posts[index].title;
    editAuthor.value = posts[index].author;
    editContent.value = posts[index].content;
    previewImage.src = posts[index].image;

    modal.style.display = "block";

}

saveBtn.onclick = function(){

    posts[currentIndex].title = editTitle.value.trim();
    posts[currentIndex].author = editAuthor.value.trim();
    posts[currentIndex].content = editContent.value.trim();

    if(editImage.files.length > 0){

        let reader = new FileReader();

        reader.onload = function(){

            posts[currentIndex].image = reader.result;

            localStorage.setItem("posts",JSON.stringify(posts));

            modal.style.display="none";

            showPosts();

        }

        reader.readAsDataURL(editImage.files[0]);

    }

    else{

        localStorage.setItem("posts",JSON.stringify(posts));

        modal.style.display="none";

        showPosts();

    }

}

function deletePost(index){

    if(confirm("Bạn có muốn xóa bài viết này?")){

        posts.splice(index,1);

        localStorage.setItem("posts",JSON.stringify(posts));

        showPosts();

    }

}

search.addEventListener("keyup",function(){

    let keyword = search.value.toLowerCase();

    let result = posts.filter(post =>

        post.title.toLowerCase().includes(keyword) ||

        post.author.toLowerCase().includes(keyword)

    );

    showPosts(result);

});

close.onclick = function(){

    modal.style.display="none";

}

cancelBtn.onclick = function(){

    modal.style.display="none";

}

window.onclick = function(e){

    if(e.target==modal){

        modal.style.display="none";

    }

}