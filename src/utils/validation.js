export function validateProduct(form) {
const errors = {};

if (form.name.trim() === "") {
errors.name = "Nama Tidak Boleh Kosong"
}

if (form.category.trim() === "") {
errors.category = "Pilih kategory"
}

if (form.supplier.trim() === "") {
errors.supplier = "Suplier tidak boleh Kosong"
}

if (form.price.trim() === "") {
errors.price = "Harga tidak boleh kosong"
} else if (Number.isNaN(Number(form.price))){
errors.price = "Harga harus berupa angka"
} else if (Number(form.price) <= 0) {
errors.price = "Harga harus lebih dari 0"
};

if (form.stock.trim() === "") {
errors.stock ="Stock tidak boleh Kosong"
} else if (Number.isNaN(Number(form.stock))) {
errors.stock = "Stock harus berupa angka"
} else if (Number(form.stock) <= 0) {
errors.stock = "Stok harus lebih dari 0"
}
return errors;
}


export function isDuplicate (products, name, editId = null) {
const normalized = name.trim().toLowerCase();

return products.some((item) =>
item.id !== editId &&
item.name.trim().toLowerCase() === normalized
);
}
