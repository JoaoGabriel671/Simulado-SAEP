/* USUÁRIO LOGADO */

const usuario =
localStorage.getItem("usuario");

const usuariologado1 =
document.getElementById("usuariologado1");

if(usuariologado1 && usuario){

    usuariologado1.innerText =
    "Bem-vindo, " + usuario;

}

/* LOGIN */

async function login(event){

    event.preventDefault();

    const email =
    document.getElementById("loginEmail").value;

    const senha =
    document.getElementById("loginSenha").value;

    const resposta = await fetch(

        "http://localhost:3000/login",

        {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                email,
                senha
            })

        }

    );

    const dados =
    await resposta.json();

    if(resposta.ok){

        localStorage.setItem(
            "usuario",
            dados.usuario
        );

        alert(dados.mensagem);

        window.location.href =
        "gestao.html";

    }

    else{

        alert(dados.mensagem);

    }

}

/* TROCAR SEÇÕES */

function showSection(sectionId){

    document.querySelectorAll("main section")
    .forEach(section => {

        section.style.display = "none";

    });

    document.getElementById(sectionId)
    .style.display = "block";

}

/* LOGOUT */

function logout(){

    localStorage.removeItem("usuario");

    window.location.href = "login.html";

}

const formProduto = document.getElementById("form-produto");

if(formProduto){
    // ✅ CORREÇÃO 1: Adicionado 'async' antes de 'function(event)'
    formProduto.addEventListener("submit", async function(event){

        event.preventDefault();

        const id = document.getElementById("produto-id").value;

        const produto = {
            nome: document.getElementById("nome").value,
            categoria: document.getElementById("categoria").value,
            modelo: document.getElementById("modelo").value,
            tamanho: document.getElementById("tamanho").value,
            quantidade: document.getElementById("quantidade").value,
            estoquemin: document.getElementById("estoquemin").value,
            data_cadastro: document.getElementById("data_cadastro").value
        }; 
        // ❌ O erro estava aqui! Você tinha um '});' fechando a função cedo demais.
        
        let resposta;

        /* EDITAR */
        if(id){
            resposta = await fetch(
                `http://localhost:3000/produtos/${id}`,
                {
                    method:"PUT",
                    headers:{
                        "Content-Type":"application/json"
                    },
                    body:JSON.stringify(produto)
                }
            );
        }
        /* CADASTRAR */
        else{
            resposta = await fetch(
                "http://localhost:3000/produtos",
                {
                    method:"POST",
                    headers:{
                        "Content-Type":"application/json"
                    },
                    body:JSON.stringify(produto)
                }
            );
        }

        const dados = await resposta.json();
        console.log(dados);
        
        alert("Produto salvo!");
        
        document.getElementById("form-produto").reset();
        document.getElementById("produto-id").value = "";
        
        await carregarProdutos();

    }); // ✅ CORREÇÃO 2: A função agora é fechada aqui, no final de tudo!
}

async function carregarProdutos(){

    const resposta =
    await fetch("http://localhost:3000/produtos");

    const dados =
    await resposta.json();

    produtos = dados;

    listarProdutos();

    atualizarSelect();

}
/* LISTAR */

function listarProdutos(){

    document.getElementById("cards-ok")
    .innerHTML = "";

    document.getElementById("cards-baixo")
    .innerHTML = "";

    document.getElementById("cards-esgotado")
    .innerHTML = "";

    produtos.forEach(produto => {
        let card = `
        <div class="card">
            <h4>${produto.nome}</h4>
            <p>Categoria:
            ${produto.categoria}</p>
            <p>Modelo:
            ${produto.modelo}</p>
            <p>Quantidade:
            ${produto.quantidade}</p>
            <p>Mínimo:
            ${produto.estoquemin}</p>
            <button onclick="editarProduto(${produto.id})">
                Editar
            </button>
            <button onclick="excluirProduto(${produto.id})">
                Excluir
            </button>
        </div>
        `;
        if(produto.quantidade == 0){
            document.getElementById("cards-esgotado")
            .innerHTML += card;
        }else if(
            produto.quantidade <= produto.estoquemin
        ){
            document.getElementById("cards-baixo")
            .innerHTML += card;
        }else{
            document.getElementById("cards-ok")
            .innerHTML += card;
        }
    });
}

/* EDITAR */

function editarProduto(id){
    let produto =
    produtos.find(p => p.id == id);

    showSection("cadastro-produto");

    document.getElementById("produto-id")
    .value = produto.id;

    document.getElementById("nome")
    .value = produto.nome;

    document.getElementById("categoria")
    .value = produto.categoria;

    document.getElementById("modelo")
    .value = produto.modelo;

    document.getElementById("tamanho")
    .value = produto.tamanho;

    document.getElementById("quantidade")
    .value = produto.quantidade;

    document.getElementById("estoquemin")
    .value = produto.estoquemin;

    document.getElementById("data_cadastro")
    .value = produto.data_cadastro;
}

/* EXCLUIR */

async function excluirProduto(id){

    const resposta = await fetch(

        `http://localhost:3000/produtos/${id}`,

        {
            method:"DELETE"
        }

    );

    const dados = await resposta.json();

    console.log(dados);

    alert("Produto excluído!");

    await carregarProdutos();

}
/* SELECT */

function atualizarSelect(){

    let select =
    document.getElementById("produtoMov");

    select.innerHTML = "";
    produtos.forEach(produto => {
        select.innerHTML += `
        <option value="${produto.id}">
            ${produto.nome}
        </option>

        `;
    });
}

/* MOVIMENTAÇÃO */

document.getElementById("form-movimentacao")
.addEventListener("submit", async function(event){

    event.preventDefault();

    const movimentacao = {

        produto_id:
        document.getElementById("produtoMov").value,

        tipo:
        document.getElementById("tipoMov").value,

        quantidade:
        document.getElementById("quantidadeMov").value,

        data_movimentacao:
        document.getElementById("dataMov").value

    };

    const resposta = await fetch(

        "http://localhost:3000/movimentacao",

        {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify(movimentacao)

        }

    );

    const dados = await resposta.json();

    alert(dados.mensagem);

    await carregarProdutos();

    this.reset();

});

/* CARREGAR */
window.onload = function(){

    carregarProdutos();

}

/* LISTAR (Agora com Ordem Alfabética de A a Z) */
function listarProdutos(listaParaExibir = produtos){

    // Limpa o Kanban
    document.getElementById("cards-ok").innerHTML = "";
    document.getElementById("cards-baixo").innerHTML = "";
    document.getElementById("cards-esgotado").innerHTML = "";

    // Limpa a tabela da tela de cadastro
    const tabelaCadastro = document.getElementById("corpo-tabela-cadastro");
    if (tabelaCadastro) {
        tabelaCadastro.innerHTML = "";
    }

    // ✅ NOVO: Cria uma cópia da lista e ordena de A a Z pelo nome do produto
    // O 'localeCompare' serve para que o JavaScript não se confunda com acentos e cedilhas
    const listaOrdenada = [...listaParaExibir].sort((a, b) => {
        return a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' });
    });

    // ✅ Agora usamos a 'listaOrdenada' para desenhar os elementos na tela
    listaOrdenada.forEach(produto => {
        let card = `
        <div class="card">
            <h4>${produto.nome}</h4>
            <p>Categoria: ${produto.categoria}</p>
            <p>Modelo: ${produto.modelo}</p>
            <p>Quantidade: ${produto.quantidade}</p>
            <p>Mínimo: ${produto.estoquemin}</p>
            <button onclick="editarProduto(${produto.id})">Editar</button>
            <button onclick="excluirProduto(${produto.id})">Excluir</button>
        </div>
        `;
        
        if(produto.quantidade == 0){
            document.getElementById("cards-esgotado").innerHTML += card;
        } else if(produto.quantidade <= produto.estoquemin){
            document.getElementById("cards-baixo").innerHTML += card;
        } else {
            document.getElementById("cards-ok").innerHTML += card;
        }

        if (tabelaCadastro) {
            tabelaCadastro.innerHTML += `
            <tr>
                <td style="padding: 8px;">${produto.nome}</td>
                <td style="padding: 8px;">${produto.categoria}</td>
                <td style="padding: 8px;">${produto.quantidade} unidades</td>
                <td style="padding: 8px;">
                    <button onclick="editarProduto(${produto.id})">Editar</button>
                </td>
            </tr>
            `;
        }
    });
}

/* ✅ NOVA FUNÇÃO: FILTRAR PRODUTOS */
function filtrarProdutos() {
    // Pega o termo digitado e transforma em letras minúsculas (para a busca não ser sensível a maiúsculas)
    const termoBusca = document.getElementById("campo-busca").value.toLowerCase();

    // Filtra a lista global baseado no nome ou na categoria do produto
    const produtosFiltrados = produtos.filter(produto => {
        const nomeMatches = produto.nome.toLowerCase().includes(termoBusca);
        const categoriaMatches = produto.categoria.toLowerCase().includes(termoBusca);
        
        return nomeMatches || categoriaMatches;
    });

    // Redesenha a tela (tanto o Kanban quanto a tabela) exibindo apenas os resultados filtrados
    listarProdutos(produtosFiltrados);
}