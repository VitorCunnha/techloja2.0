let produtos = [];
let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

const listaProdutos = document.getElementById("lista-produtos");
const contadorCarrinho = document.getElementById("contador-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");
const itensCarrinho = document.getElementById("itens-carrinho");
const modalCarrinho = document.getElementById("modal-carrinho");
const btnCarrinho = document.getElementById("btn-carrinho");
const fecharCarrinho = document.getElementById("fechar-carrinho");
const busca = document.getElementById("busca");
const botoesFiltro = document.querySelectorAll(".filtro");
const btnFinalizar = document.getElementById("finalizar-pedido");

async function carregarProdutos() {
  try {
    const resposta = await fetch("produtos.json");
    produtos = await resposta.json();
    renderizarProdutos(produtos);
  } catch (erro) {
    listaProdutos.innerHTML = "<p>Erro ao carregar produtos.</p>";
    console.error("Erro ao buscar JSON:", erro);
  }
}

function renderizarProdutos(lista) {
  listaProdutos.innerHTML = "";

  if (lista.length === 0) {
    listaProdutos.innerHTML = "<p class='mensagem-vazia'>Nenhum produto encontrado.</p>";
    return;
  }

  lista.forEach(produto => {
    const card = document.createElement("div");
    card.className = "card-produto";

    card.innerHTML = `
      <img src="${produto.imagem}" alt="${produto.nome}">
      <div class="info-produto">
        <h3>${produto.nome}</h3>
        <p>${produto.descricao}</p>
        <div class="preco">R$ ${produto.preco.toFixed(2)}</div>
        <button class="btn-comprar" onclick="adicionarAoCarrinho(${produto.id})">Adicionar ao carrinho</button>
      </div>
    `;

    listaProdutos.appendChild(card);
  });
}

function adicionarAoCarrinho(id) {
  const produto = produtos.find(item => item.id === id);

  const itemExistente = carrinho.find(item => item.id === id);

  if (itemExistente) {
    itemExistente.quantidade++;
  } else {
    carrinho.push({ ...produto, quantidade: 1 });
  }

  salvarCarrinho();
  atualizarCarrinho();
}

function removerDoCarrinho(id) {
  carrinho = carrinho.filter(item => item.id !== id);
  salvarCarrinho();
  atualizarCarrinho();
}

function salvarCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function atualizarCarrinho() {
  contadorCarrinho.textContent = carrinho.reduce((total, item) => total + item.quantidade, 0);

  itensCarrinho.innerHTML = "";

  if (carrinho.length === 0) {
    itensCarrinho.innerHTML = "<p class='mensagem-vazia'>Seu carrinho está vazio.</p>";
    totalCarrinho.textContent = "0.00";
    return;
  }

  let total = 0;

  carrinho.forEach(item => {
    total += item.preco * item.quantidade;

    const div = document.createElement("div");
    div.className = "item-carrinho";

    div.innerHTML = `
      <div>
        <strong>${item.nome}</strong><br>
        Quantidade: ${item.quantidade}<br>
        R$ ${(item.preco * item.quantidade).toFixed(2)}
      </div>
      <button onclick="removerDoCarrinho(${item.id})">Remover</button>
    `;

    itensCarrinho.appendChild(div);
  });

  totalCarrinho.textContent = total.toFixed(2);
}

function finalizarPedido() {
  if (carrinho.length === 0) {
    alert("Seu carrinho está vazio.");
    return;
  }

  const pedidos = JSON.parse(localStorage.getItem("pedidos")) || [];

  const novoPedido = {
    data: new Date().toLocaleString(),
    itens: carrinho,
    total: carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0)
  };

  pedidos.push(novoPedido);
  localStorage.setItem("pedidos", JSON.stringify(pedidos));

  carrinho = [];
  salvarCarrinho();
  atualizarCarrinho();
  modalCarrinho.classList.add("escondido");

  alert("Pedido finalizado com sucesso!");
}

btnCarrinho.addEventListener("click", () => {
  modalCarrinho.classList.remove("escondido");
});

fecharCarrinho.addEventListener("click", () => {
  modalCarrinho.classList.add("escondido");
});

window.addEventListener("click", e => {
  if (e.target === modalCarrinho) {
    modalCarrinho.classList.add("escondido");
  }
});

busca.addEventListener("input", () => {
  const termo = busca.value.toLowerCase();

  const filtrados = produtos.filter(produto =>
    produto.nome.toLowerCase().includes(termo) ||
    produto.descricao.toLowerCase().includes(termo)
  );

  renderizarProdutos(filtrados);
});

botoesFiltro.forEach(botao => {
  botao.addEventListener("click", () => {
    document.querySelector(".filtro.ativo").classList.remove("ativo");
    botao.classList.add("ativo");

    const categoria = botao.dataset.categoria;

    if (categoria === "todos") {
      renderizarProdutos(produtos);
    } else {
      const filtrados = produtos.filter(produto => produto.categoria === categoria);
      renderizarProdutos(filtrados);
    }
  });
});

btnFinalizar.addEventListener("click", finalizarPedido);

carregarProdutos();
atualizarCarrinho();