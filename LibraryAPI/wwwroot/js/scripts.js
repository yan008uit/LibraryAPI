const apiBase = "https://localhost:7198/api";
let authorsMap = {};
let categoriesMap = {};
let currentSort = { column: '', asc: true };

// Sorting functions
function sortTable(column) {
    const tbody = $("#books-table tbody");
    const rows = tbody.find("tr").get();

    rows.sort((a, b) => {
        let valA, valB;
        switch (column) {
            case 'author':
                valA = $(a).children("td").eq(2).text().toLowerCase();
                valB = $(b).children("td").eq(2).text().toLowerCase();
                break;
            case 'category':
                valA = $(a).children("td").eq(3).text().toLowerCase();
                valB = $(b).children("td").eq(3).text().toLowerCase();
                break;
            case 'year':
                valA = parseInt($(a).children("td").eq(3).text());
                valB = parseInt($(b).children("td").eq(3).text());
                break;
            default:
                valA = $(a).children("td").eq(getColumnIndex(column)).text().toLowerCase();
                valB = $(b).children("td").eq(getColumnIndex(column)).text().toLowerCase();
        }
        if (valA < valB) return currentSort.asc ? -1 : 1;
        if (valA > valB) return currentSort.asc ? 1 : -1;
        return 0;
    });

    tbody.empty().append(rows);
    updateSortArrows();
}

function getColumnIndex(column) {
    switch (column) {
        case 'title': return 1;
        case 'author': return 2;
        case 'category': return 3;
        case 'year': return 4;
        case 'description': return 5;
        default: return 0;
    }
}

function updateSortArrows() {
    $("#books-table th[data-column]").each(function () {
        const col = $(this).data("column");
        const arrow = $(this).find(".sort-arrow");
        arrow.text('');
        if (col === currentSort.column) arrow.text(currentSort.asc ? '⬆️' : '⬇️');
    });
}

$("#books-table th[data-column]").on("click", function () {
    const column = $(this).data("column");
    if (currentSort.column === column) currentSort.asc = !currentSort.asc;
    else {
        currentSort.column = column;
        currentSort.asc = true;
    }
    sortTable(column);
});

function showMessage(msg, type = "success") {
    $("#messages").text(msg).removeClass().addClass(type);
    setTimeout(() => $("#messages").text(""), 4000);
}

// Fetch Authors & Categories
function fetchAuthors() {
    return $.getJSON(apiBase + "/Authors").done(authors => {
        const sel = $("#authorId");
        sel.find("option:not([disabled])").remove();
        authors.forEach(a => {
            sel.append(`<option value="${a.id}">${a.firstName} ${a.lastName}</option>`);
            authorsMap[a.id] = `${a.firstName} ${a.lastName}`;
        });
        sel.append('<option value="new">Legg til ny forfatter...</option>');
    });
}

function fetchCategories() {
    return $.getJSON(apiBase + "/Categories").done(categories => {
        const sel = $("#categoryId");
        sel.find("option:not([disabled])").remove();
        categories.forEach(c => {
            sel.append(`<option value="${c.id}">${c.name}</option>`);
            categoriesMap[c.id] = c.name;
        });
        sel.append('<option value="new">Legg til ny kategori...</option>');
    });
}

// Fetch Books
function fetchBooks() {
    $.getJSON(apiBase + "/Books").done(data => {
        const tbody = $("#books-table tbody");
        tbody.empty();
        data.forEach(b => {
            tbody.append(`
                <tr>
                    <td>${b.title}</td>
                    <td>${authorsMap[b.authorId] ?? ""}</td>
                    <td>${categoriesMap[b.categoryId] ?? ""}</td>
                    <td>${b.year}</td>
                    <td>${b.description ?? ""}</td>
                    <td>
                        <button class="edit" data-id="${b.id}">Rediger</button>
                        <button class="delete" data-id="${b.id}">Slett</button>
                    </td>
                </tr>
            `);
        });
    });
}

// Show/hide New Author/Category
$("#authorId").on("change", function () { $("#newAuthorDiv").toggle($(this).val() === "new"); });
$("#categoryId").on("change", function () { $("#newCategoryDiv").toggle($(this).val() === "new"); });

// Save New Author
$("#saveNewAuthorBtn").on("click", function () {
    const firstName = $("#newAuthorFirstName").val().trim();
    const lastName = $("#newAuthorLastName").val().trim();
    if (!firstName || !lastName) return showMessage("Fyll inn både fornavn og etternavn", "error");

    $.ajax({
        url: apiBase + "/Authors",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ firstName, lastName })
    }).done(author => {
        showMessage("Forfatter lagt til!");
        fetchAuthors().done(() => $("#authorId").val(author.id));

        $("#newAuthorFirstName").val('');
        $("#newAuthorLastName").val('');
        $("#newAuthorDiv").hide();
    }).fail(() => showMessage("Forfatteren finnes allerede.", "error"));
    $("#authorId").val("");
});

// Save New Category
$("#saveNewCategoryBtn").on("click", function () {
    const name = $("#newCategoryName").val().trim();
    if (!name) return showMessage("Fyll inn kategori", "error");

    $.ajax({
        url: apiBase + "/Categories",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ name })
    }).done(category => {
        showMessage("Kategori lagt til!");
        fetchCategories().done(() => $("#categoryId").val(category.id));

        $("#newCategoryName").val('');
        $("#newCategoryDiv").hide();
    }).fail(() => showMessage("Kategorien finnes allerede.", "error"));
    $("#categoryId").val("");
});

// Add / Edit Book
$("#add-book-form").on("submit", function (e) {
    e.preventDefault();

    const bookId = parseInt($("#bookId").val()) || 0;
    const title = $("#title").val().trim();
    const year = parseInt($("#year").val());
    const authorId = parseInt($("#authorId").val());
    const categoryId = parseInt($("#categoryId").val()) || null;
    const description = $("#description").val();

    if (!title) return showMessage("Tittel er påkrevd", "error");
    if (isNaN(year)) return showMessage("År er påkrevd", "error");
    if (isNaN(authorId)) return showMessage("Velg en gyldig forfatter", "error");

    const payload = { id: bookId, title, year, authorId, categoryId, description };
    const method = bookId ? "PUT" : "POST";
    const url = bookId ? `${apiBase}/Books/${bookId}` : `${apiBase}/Books`;

    $.ajax({ url, method, contentType: "application/json", data: JSON.stringify(payload) })
        .done(() => {
            showMessage(bookId ? "Bok oppdatert!" : "Bok lagt til!");
            fetchBooks();
            resetForm();
        })
        .fail(jqXHR => {
            let msg = "Feil ved lagring";

            if (jqXHR.status === 409) {
                msg = jqXHR.responseJSON?.message;
            } else if (jqXHR.status === 400) {
                msg = jqXHR.responseJSON?.message;
            }
            showMessage(msg, "error");
        });
});

function resetForm() {
    $("#add-book-form")[0].reset();
    $("#bookId").val('');
}

// Delete Book
$("#books-table").on("click", ".delete", function () {
    const id = $(this).data("id");
    $.ajax({ url: `${apiBase}/Books/${id}`, method: "DELETE" })
        .done(() => { showMessage("Bok slettet"); fetchBooks(); })
        .fail(() => showMessage("Feil ved sletting", "error"));
});

// Edit Book
$("#books-table").on("click", ".edit", function () {
    const id = $(this).data("id");
    $.getJSON(`${apiBase}/Books/${id}`).done(b => {
        $("#bookId").val(b.id);
        $("#title").val(b.title);
        $("#year").val(b.year);
        $("#description").val(b.description);
        $("#authorId").val(b.authorId);
        $("#categoryId").val(b.categoryId);
    });
});

$(function () {
    $.when(fetchAuthors(), fetchCategories()).done(fetchBooks);
});