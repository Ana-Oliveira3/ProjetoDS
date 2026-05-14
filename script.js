// Agora a lista começa vazia para você cadastrar manualmente
let mockBooks = JSON.parse(localStorage.getItem('myBooksInventory')) || [];

// Variáveis de controle
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentBookId = null;
// Inicialização
window.onload = () => {
    updateUI();
    renderBooks();
};

// Navegação entre as "páginas"
function navigate(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    
    if (pageId === 'cart') renderCart();
}

// Renderiza os livros na Home
function renderBooks() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = '';
    
    if (mockBooks.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: white;">Nenhum livro cadastrado ainda. 👻</p>';
        return;
    }

    mockBooks.forEach(book => {
        const div = document.createElement('div');
        div.className = 'card';
        
        // SÓ cria o HTML do botão se:
        // 1. Existe um usuário logado
        // 2. O papel (role) desse usuário é exatamente 'seller'
        let editBtnHtml = '';
        if (currentUser && currentUser.role === 'seller') {
            editBtnHtml = `
                <button onclick="event.stopPropagation(); openEditPage(${book.id})" 
                        style="background: var(--logo-bg-dark); color: white; border: none; 
                        padding: 8px; border-radius: 4px; margin-top: 10px; cursor: pointer; width: 100%;">
                    ⚙️ Editar Livro
                </button>`;
        }

        div.innerHTML = `
            <img src="${book.img}" alt="${book.title}">
            <h3>${book.title}</h3>
            <p class="price">R$ ${book.price.toFixed(2)}</p>
            ${editBtnHtml}
        `;
        div.onclick = () => viewBook(book.id);
        grid.appendChild(div);
    });
}

// Abre a página de Detalhes do Livro
function viewBook(id) {
    currentBookId = id;
    const book = mockBooks.find(b => b.id === id);
    const info = document.getElementById('bookInfo');
    
    info.innerHTML = `
        <img src="${book.img}" style="width: 200px; border-radius: 8px;">
        <div>
            <div>
                <h2>${book.title}</h2>
                <p><strong>Autor:</strong> ${book.author}</p>
                <p style="margin-top: 15px; color: #555; line-height: 1.5;">
                    <strong>Sinopse:</strong><br>
                    ${book.description || "Este livro ainda não possui uma descrição."}
                </p>
                <p class="price">R$ ${book.price.toFixed(2)}</p>
            </div>
            <button onclick="addToCart(${book.id})">Adicionar ao Carrinho</button>
        </div>
    `;

    document.getElementById('addCommentBox').style.display = currentUser ? 'block' : 'none';
    document.getElementById('loginToComment').style.display = currentUser ? 'none' : 'block';
    
    navigate('book-details');
}

// Adiciona livro ao carrinho
function addToCart(id) {
    if (!currentUser) {
        alert("Você precisa estar logado para comprar, fantasminha! 👻");
        navigate('login');
        return;
    }
    const book = mockBooks.find(b => b.id === id);
    cart.push(book);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateUI();
    alert("Adicionado ao carrinho!");
}

// Renderiza o Carrinho
function renderCart() {
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    container.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 20px;">Seu carrinho está vazio.</p>';
    } else {
        cart.forEach((item, index) => {
            total += item.price;
            container.innerHTML += `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; padding:15px; background:#fff; color:#333; border-radius:4px;">
                    <div style="display:flex; align-items:center;">
                        <img src="${item.img}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px; margin-right: 15px;">
                        <p style="font-weight:bold;">${item.title}</p>
                    </div>
                    <p>R$ ${item.price.toFixed(2)} <button onclick="removeFromCart(${index})" style="color:red; background:none; border:none; margin-left:15px; cursor:pointer; font-weight:bold;">X</button></p>
                </div>
            `;
        });
    }
    totalEl.innerText = total.toFixed(2);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    updateUI();
}

function proceedToCheckout() {
    if (cart.length === 0) return alert("Carrinho vazio!");
    if (!currentUser) return navigate('login');
    
    document.getElementById('checkoutAddress').value = currentUser.address;
    navigate('checkout');
}

function processPayment(e) {
    e.preventDefault();
    alert("Compra realizada com sucesso, fantasminha! 👻 Suas leituras assustadoras estão a caminho.");
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateUI();
    navigate('home');
}

// Sistema de Auth (LocalStorage)
function doRegister(e) {
    e.preventDefault();
    const user = {
        name: document.getElementById('regName').value,
        cpf: document.getElementById('regCpf').value,
        date: document.getElementById('regDate').value,
        phone: document.getElementById('regPhone').value,
        address: document.getElementById('regAddress').value,
        email: document.getElementById('regEmail').value,
        pass: document.getElementById('regPass').value,
        role: document.getElementById('regRole').value
    };

    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.email === user.email)) {
        return alert("E-mail já cadastrado!");
    }

    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    alert("Cadastro realizado! Faça o login.");
    navigate('login');
}

function doLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;
    const users = JSON.parse(localStorage.getItem('users')) || [];

    const user = users.find(u => u.email === email && u.pass === pass);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        updateUI();
        navigate('home');
    } else {
        alert("E-mail ou senha incorretos!");
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUI();
    navigate('home');
}

// --- MÁSCARAS DE INPUT ---

function maskCPF(i) {
    let v = i.value;
    if (isNaN(v[v.length - 1])) { // impede digitar letra
        i.value = v.substring(0, v.length - 1);
        return;
    }
    i.setAttribute("maxlength", "14");
    if (v.length == 3 || v.length == 7) i.value += ".";
    if (v.length == 11) i.value += "-";
}

function maskPhone(i) {
    let v = i.value.replace(/\D/g, ""); // Remove tudo que não é dígito
    v = v.replace(/^(\d{2})(\d)/g, "($1) $2"); // Coloca parênteses no DDD
    v = v.replace(/(\d{5})(\d)/, "$1-$2"); // Coloca hífen no número
    i.value = v;
}

// --- NOVO: Função para o Vendedor adicionar livros ---
function sellerAddBook(e) {
    e.preventDefault();
    
    const newBook = {
        id: Date.now(), // Usa o timestamp como ID único
        title: document.getElementById('newBookTitle').value,
        author: document.getElementById('newBookAuthor').value,
        price: parseFloat(document.getElementById('newBookPrice').value),
        description: document.getElementById('newBookDescription').value,
        img: document.getElementById('newBookUrl').value
    };

    mockBooks.push(newBook);
    
    // ESTA LINHA SALVA NO NAVEGADOR:
    localStorage.setItem('myBooksInventory', JSON.stringify(mockBooks));
    
    alert("Livro anunciado com sucesso! 👻");
    document.getElementById('addBookForm').reset();
    renderBooks(); 
    navigate('home');
}

// --- ATUALIZAÇÃO DA UI (Header e Botão Vendedor) ---
function updateUI() {
    const greeting = document.getElementById('userGreeting');
    const navActions = document.querySelector('.nav-actions');
    
    // Remove botão de vendedor antigo se existir para não duplicar
    const oldSellerBtn = document.getElementById('btnAnunciar');
    if(oldSellerBtn) oldSellerBtn.remove();

    if (currentUser) {
        greeting.innerHTML = `Olá, ${currentUser.name} | <span onclick="logout()" style="color: #ffb191; cursor:pointer;">Sair</span>`;
        
        // Se for vendedor, adiciona o botão de anunciar
        if (currentUser.role === 'seller') {
            const sellerBtn = document.createElement('button');
            sellerBtn.id = 'btnAnunciar';
            sellerBtn.className = 'cart-btn';
            sellerBtn.style.backgroundColor = '#2e7d32'; // Verde para diferenciar
            sellerBtn.innerText = '＋ Anunciar Livro';
            sellerBtn.onclick = () => navigate('seller-panel');
            navActions.prepend(sellerBtn);
        }
    } else {
        greeting.innerHTML = `<span onclick="navigate('login')">Entrar / Cadastrar</span>`;
    }
    document.getElementById('cartCount').innerText = cart.length;
}

// --- ATUALIZAÇÃO DA FUNÇÃO DE COMENTÁRIOS (Visual Novo) ---
function addComment() {
    const text = document.getElementById('commentText').value;
    const fileInput = document.getElementById('commentImage');
    
    if(!text) return;

    const list = document.getElementById('commentsList');
    
    // Remove a mensagem de "Ainda não há avaliações" se for o primeiro comentário
    if(list.innerHTML.includes("Ainda não há avaliações")) list.innerHTML = "";

    let imgHTML = '';
    if (fileInput.files && fileInput.files) {
        const url = URL.createObjectURL(fileInput.files);
        imgHTML = `<img src="${url}" class="comment-img-preview">`;
    }

    const commentCard = `
        <div class="comment-card">
            <strong>👻 ${currentUser.name}</strong>
            <p>${text}</p>
            ${imgHTML}
            <small style="color:#999; display:block; margin-top:5px;">Postado agora</small>
        </div>
    `;

    list.innerHTML += commentCard;
    document.getElementById('commentText').value = '';
    fileInput.value = '';
    list.scrollTop = list.scrollHeight;
}

// --- MÁSCARAS (Repetindo para garantir que funcionem) ---
function maskCPF(i) {
    let v = i.value.replace(/\D/g, "");
    if (v.length > 11) v = v.substring(0, 11);
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    i.value = v;
}

function maskPhone(i) {
    let v = i.value.replace(/\D/g, "");
    v = v.replace(/^(\d{2})(\d)/g, "($1) $2");
    v = v.replace(/(\d{5})(\d)/, "$1-$2");
    i.value = v;
}

// Abre a página de edição preenchendo os campos
function openEditPage(id) {
    const book = mockBooks.find(b => b.id === id);
    if (!book) return;

    document.getElementById('editBookId').value = book.id;
    document.getElementById('editBookTitle').value = book.title;
    document.getElementById('editBookAuthor').value = book.author;
    document.getElementById('editBookPrice').value = book.price;
    document.getElementById('editBookUrl').value = book.img;
    document.getElementById('editBookDescription').value = book.description;

    navigate('edit-book-panel');
}

// Salva as alterações no localStorage
function saveBookEdit(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('editBookId').value);
    
    const index = mockBooks.findIndex(b => b.id === id);
    if (index !== -1) {
        mockBooks[index] = {
            id: id,
            title: document.getElementById('editBookTitle').value,
            author: document.getElementById('editBookAuthor').value,
            price: parseFloat(document.getElementById('editBookPrice').value),
            img: document.getElementById('editBookUrl').value,
            description: document.getElementById('editBookDescription').value
        };

        localStorage.setItem('myBooksInventory', JSON.stringify(mockBooks));
        alert("Livro atualizado com sucesso! 👻");
        renderBooks();
        navigate('home');
    }
}

// Função opcional para excluir o livro
function deleteBook() {
    const id = parseInt(document.getElementById('editBookId').value);
    if (confirm("Tem certeza que deseja excluir este livro assustador?")) {
        mockBooks = mockBooks.filter(b => b.id !== id);
        localStorage.setItem('myBooksInventory', JSON.stringify(mockBooks));
        renderBooks();
        navigate('home');
    }
}