let posts = JSON.parse(localStorage.getItem("posts")) || [];

const postForm = document.getElementById("postForm");

const title = document.getElementById("title");
const author = document.getElementById("author");
const image = document.getElementById("image");
const content = document.getElementById("content");

postForm.addEventListener("submit", function (e) {

    e.preventDefault();

    if (
        title.value.trim() == "" ||
        author.value.trim() == "" ||
        content.value.trim() == ""
    ) {

        alert("Vui lòng nhập đầy đủ thông tin!");

        return;

    }

    if (image.files.length > 0) {

        let reader = new FileReader();

        reader.onload = function () {

            let post = {

                id: Date.now(),

                title: title.value.trim(),

                author: author.value.trim(),

                image: reader.result,

                content: content.value.trim(),

                date: new Date().toLocaleDateString("vi-VN")

            };

            posts.push(post);

            localStorage.setItem("posts", JSON.stringify(posts));

            alert("Thêm bài viết thành công!");

            window.location.href = "quanlybaiviet.html";

        };

        reader.readAsDataURL(image.files[0]);

    } else {

        let post = {

            id: Date.now(),

            title: title.value.trim(),

            author: author.value.trim(),

            image: "images/no-image.png",

            content: content.value.trim(),

            date: new Date().toLocaleDateString("vi-VN")

        };

        posts.push(post);

        localStorage.setItem("posts", JSON.stringify(posts));

        alert("Thêm bài viết thành công!");

        window.location.href = "quanlybaiviet.html";

    }

});

postForm.addEventListener("reset", function () {

    setTimeout(function () {

        title.focus();

    }, 100);

});