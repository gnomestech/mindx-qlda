let posts = JSON.parse(localStorage.getItem("posts")) || [];

const postForm = document.getElementById("postForm");

const title = document.getElementById("title");
const content = document.getElementById("content");
const author = document.getElementById("author");

postForm.addEventListener("submit", function (e) {

    console.log("Đã bấm Thêm bài viết");

    e.preventDefault();

    if (
        title.value.trim() === "" ||
        content.value.trim() === "" ||
        author.value.trim() === ""
    ) {

        alert("Vui lòng nhập đầy đủ thông tin!");

        return;

    }

    let post = {

        id: Date.now(),

        title: title.value.trim(),

        content: content.value.trim(),

        author: author.value.trim(),

        date: new Date().toLocaleDateString("vi-VN")

    };

    console.log(post);

    posts.push(post);

    localStorage.setItem("posts", JSON.stringify(posts));

    console.log(JSON.parse(localStorage.getItem("posts")));

    alert("Thêm bài viết thành công!");

    postForm.reset();

    window.location.href = "quanlybaiviet.html";

});