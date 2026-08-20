let pedido = [];
let historicoPedidos = JSON.parse(localStorage.getItem("historico_salgados")) || [];
let descontoCupom = 0; // percentual de desconto (ex: 0.05 para 5%)
let nomeCupom = "";

// Função para aplicar cupom de desconto
function aplicarCupom() {
    let input = document.getElementById("input-cupom");
    let mensagem = document.getElementById("mensagem-cupom");
    let codigo = input ? input.value.trim().toUpperCase() : "";

    if (codigo === "SENAI") {
        descontoCupom = 0.05;
        nomeCupom = "SENAI";
        if (mensagem) {
            mensagem.style.color = "#28a745";
            mensagem.innerText = "Cupom SENAI (5% OFF) aplicado!";
        }
    } else if (codigo === "") {
        descontoCupom = 0;
        nomeCupom = "";
        if (mensagem) {
            mensagem.style.color = "#dc3545";
            mensagem.innerText = "Digite um cupom.";
        }
    } else {
        descontoCupom = 0;
        nomeCupom = "";
        if (mensagem) {
            mensagem.style.color = "#dc3545";
            mensagem.innerText = "Cupom inválido!";
        }
    }
    mostrarpedido();
}

// Função para calcular o subtotal sem desconto
function valsubtotal() {
    let total = 0;
    for (let produto of pedido) {
        total += produto.subtotal;
    }
    return total;
}

// Função para calcular o valor total com desconto do cupom
function valtotal() {
    let subtotal = valsubtotal();
    let total = subtotal - (subtotal * descontoCupom);
    return total;
}

// Função para adicionar produto ao pedido
function adicionarproduto(nome, preco, quantidade = 1) {
    let itemExistente = pedido.find(item => item.nome === nome); //verifica se o produto que vai adicionar já existe no pedido (sacola)

    if (itemExistente) { //se o produto já existir no pedido, ele soma a quantidade
        itemExistente.quantidade += quantidade;
        itemExistente.subtotal = itemExistente.quantidade * itemExistente.preco;
    } else { //se o produto não existir no pedido, ele cria um novo produto na sacola
        let subtotal = preco * quantidade;
        let produto = {
            nome: nome,
            preco: preco,
            quantidade: quantidade,
            subtotal: subtotal
        };
        pedido.push(produto);
    }

    mostrarpedido();
}

// Função para remover produto do pedido
function removerproduto(nome) {
    let itemExistente = pedido.find(item => item.nome === nome); //verifica se o produto que vai remover já existe no pedido (sacola)

    if (itemExistente) {
        if (itemExistente.quantidade > 1) { //se o produto tiver mais de 1 unidade no pedido, ele subtrai 1 unidade
            itemExistente.quantidade -= 1;
            itemExistente.subtotal = itemExistente.quantidade * itemExistente.preco;
        } else { //se o produto tiver 1 unidade no pedido, ele remove o produto do pedido (sacola)
            pedido = pedido.filter(item => item.nome !== nome);
        }
    }

    mostrarpedido();
}

// Função para esvaziar a sacola
function esvaziarpedido() {
    pedido = [];
    descontoCupom = 0;
    nomeCupom = "";
    let input = document.getElementById("input-cupom");
    let mensagem = document.getElementById("mensagem-cupom");
    if (input) input.value = "";
    if (mensagem) mensagem.innerText = "";
    mostrarpedido();
}

// Função para abrir o resumo do pedido
function abrirResumo() {
    if (pedido.length === 0) return;

    let modal = document.getElementById("modal-resumo");
    let conteudo = document.getElementById("conteudo-resumo");
    let resumoTotal = document.getElementById("resumo-total");

    conteudo.innerHTML = "";

    let tabela = document.createElement("table");
    tabela.className = "tabela-resumo";
    tabela.innerHTML = `
        <thead>
            <tr>
                <th>Item</th>
                <th>Qtd</th>
                <th>Preço Unit.</th>
                <th>Subtotal</th>
            </tr>
        </thead>
        <tbody>
            ${pedido.map(item => `
                <tr>
                    <td>${item.nome}</td>
                    <td>${item.quantidade}</td>
                    <td>R$ ${item.preco.toFixed(2).replace('.', ',')}</td>
                    <td>R$ ${item.subtotal.toFixed(2).replace('.', ',')}</td>
                </tr>
            `).join('')}
        </tbody>
    `;

    conteudo.appendChild(tabela);

    let subtotal = valsubtotal();
    let totalFinal = valtotal();

    if (descontoCupom > 0) {
        let valorDesconto = subtotal * descontoCupom;
        resumoTotal.innerHTML = `
            <div style="font-size: 0.95rem; color: #555;">Subtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}</div>
            <div style="font-size: 0.95rem; color: #28a745;">Desconto (${nomeCupom} 5%): - R$ ${valorDesconto.toFixed(2).replace('.', ',')}</div>
            <div style="margin-top: 5px;">Total: R$ ${totalFinal.toFixed(2).replace('.', ',')}</div>
        `;
    } else {
        resumoTotal.innerText = `R$ ${totalFinal.toFixed(2).replace('.', ',')}`;
    }

    modal.style.display = "flex";
}

// Função para fechar o resumo do pedido
function fecharResumo() {
    let modal = document.getElementById("modal-resumo");
    modal.style.display = "none";
}

// Função para salvar o histórico no localStorage
function salvarHistorico() {
    localStorage.setItem("historico_salgados", JSON.stringify(historicoPedidos));
}

// Função para limpar o histórico de pedidos
function limparHistorico() {
    if (historicoPedidos.length === 0) return;
    if (confirm("Deseja realmente limpar todo o histórico de pedidos?")) {
        historicoPedidos = [];
        salvarHistorico();
        mostrarHistorico();
    }
}

// Função para exibir o histórico de pedidos
function mostrarHistorico() {
    let container = document.getElementById("historico-pedidos");
    if (!container) return;

    if (historicoPedidos.length === 0) {
        container.innerHTML = '<p class="historico-vazio">Nenhum pedido realizado ainda.</p>';
        return;
    }

    container.innerHTML = "";

    // Exibe do pedido mais recente para o mais antigo
    [...historicoPedidos].reverse().forEach(pedidoHist => {
        let card = document.createElement("div");
        card.className = "card-historico";

        let itensHTML = pedidoHist.itens.map(item => `
            <li>${item.quantidade}x ${item.nome} - R$ ${item.subtotal.toFixed(2).replace('.', ',')}</li>
        `).join('');

        let infoDesconto = pedidoHist.desconto > 0
            ? `<span class="historico-desconto">(Cupom ${pedidoHist.cupom}: ${pedidoHist.desconto * 100}% OFF)</span>`
            : '';

        card.innerHTML = `
            <div class="card-historico-header">
                <strong>Pedido #${pedidoHist.id}</strong>
                <span class="historico-data">${pedidoHist.data}</span>
            </div>
            <ul class="historico-itens">
                ${itensHTML}
            </ul>
            <div class="card-historico-footer">
                ${infoDesconto}
                <span class="historico-total">Total: R$ ${pedidoHist.total.toFixed(2).replace('.', ',')}</span>
            </div>
        `;

        container.appendChild(card);
    });
}

// Função para finalizar o pedido
function confirmarPedido() {
    if (pedido.length === 0) return;

    let novoPedido = {
        id: historicoPedidos.length + 1,
        data: new Date().toLocaleString('pt-BR'),
        itens: [...pedido],
        subtotal: valsubtotal(),
        desconto: descontoCupom,
        cupom: nomeCupom,
        total: valtotal()
    };

    historicoPedidos.push(novoPedido);
    salvarHistorico();
    mostrarHistorico();

    alert("Pedido finalizado com sucesso! Obrigado pela preferência.");
    fecharResumo();
    esvaziarpedido();
}

// Função para exibir o pedido na tela (sacola)
function mostrarpedido() {
    let lista = document.getElementById("Lista de Pedidos");
    let totalElemento = document.getElementById("valor-total");
    let btnEsvaziar = document.getElementById("btn-esvaziar");
    let btnFinalizar = document.getElementById("btn-finalizar");

    if (pedido.length === 0) { //se o pedido estiver vazio
        lista.innerHTML = '<p class="pedido-vazio">Nenhum item selecionado</p>';
        if (totalElemento) {
            totalElemento.innerText = "R$ 0,00";
        }
        if (btnEsvaziar) {
            btnEsvaziar.disabled = true;
        }
        if (btnFinalizar) {
            btnFinalizar.disabled = true;
        }
        return;
    }

    if (btnEsvaziar) {
        btnEsvaziar.disabled = false;
    }
    if (btnFinalizar) {
        btnFinalizar.disabled = false;
    }

    lista.innerHTML = "";

    for (let produto of pedido) { //cria um div para cada produto no pedido (sacola)
        let itemDiv = document.createElement("div");
        itemDiv.className = "item-pedido";
        itemDiv.innerHTML = `
            <div class="info">
                <span class="nome">${produto.nome}</span>
                <span class="qtd">Qtd: ${produto.quantidade} x R$ ${produto.preco.toFixed(2).replace('.', ',')}</span>
            </div>
            <div class="item-acoes">
                <span class="subtotal">R$ ${produto.subtotal.toFixed(2).replace('.', ',')}</span>
                <button class="btn-remover" onclick="removerproduto('${produto.nome}')" title="Remover item">Remover</button>
            </div>
        `;
        lista.appendChild(itemDiv);
    }

    if (totalElemento) { //calcula o valor total do pedido (sacola)
        let total = valtotal();
        if (descontoCupom > 0) {
            let subtotal = valsubtotal();
            let valorDesconto = subtotal * descontoCupom;
            totalElemento.innerHTML = `
                <div style="font-size: 0.85rem; color: #666; font-weight: normal;">Subtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}</div>
                <div style="font-size: 0.85rem; color: #28a745; font-weight: normal;">Desc. (${nomeCupom} 5%): - R$ ${valorDesconto.toFixed(2).replace('.', ',')}</div>
                <div>R$ ${total.toFixed(2).replace('.', ',')}</div>
            `;
        } else {
            totalElemento.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
        }
    }
}

// Função para carregar e exibir os salgados do cardapio.json
function mostrarcardapio() {
    fetch("cardapio.json") //busca o arquivo cardapio.json no servidor (local)
        .then(res => res.json()) //converte a resposta para json
        .then(json => { //pega os dados do json
            let container = document.getElementById("salgados");
            let containeracomp = document.getElementById("acompanhamentos");
            container.innerHTML = ""; //limpa o container de salgados

            json.salgados.forEach(salgado => { //para cada salgado no json
                let card = document.createElement("div");
                card.className = "card-salgado";

                let precoFinal = (salgado.desconto && salgado.precoDesconto) ? salgado.precoDesconto : salgado.preco;
                let precoFinalFormatado = precoFinal.toFixed(2).replace('.', ',');

                let precoHTML = '';
                if (salgado.desconto && salgado.precoDesconto) {
                    let precoOriginalFormatado = salgado.preco.toFixed(2).replace('.', ',');
                    precoHTML = `<p class="card-preco"><span class="preco-antigo">R$ ${precoOriginalFormatado}</span> R$ ${precoFinalFormatado}</p>`;
                } else {
                    precoHTML = `<p class="card-preco">R$ ${precoFinalFormatado}</p>`;
                }

                card.innerHTML = `
                    <div class="card-img-container">
                        <img src="${salgado.imagem}" alt="${salgado.nome}" onerror="this.src='img/coxinha.png'">
                    </div>
                    <div class="card-body">
                        <h3 class="card-nome">${salgado.nome}</h3>
                        ${precoHTML}
                        <button class="btn-adicionar" onclick="adicionarproduto('${salgado.nome}', ${precoFinal}, 1)">
                            Adicionar a Sacola
                        </button>
                    </div>
                `;

                container.appendChild(card);
            });

            json.acompanhamentos.forEach(acompanhamento => { //para cada acompanhamento no json
                let card = document.createElement("div");
                card.className = "card-acompanhamento";

                let precoFinal = (acompanhamento.desconto && acompanhamento.precoDesconto) ? acompanhamento.precoDesconto : acompanhamento.preco;
                let precoFinalFormatado = precoFinal.toFixed(2).replace('.', ',');

                let precoHTML = '';
                if (acompanhamento.desconto && acompanhamento.precoDesconto) {
                    let precoOriginalFormatado = acompanhamento.preco.toFixed(2).replace('.', ',');
                    precoHTML = `<p class="card-preco"><span class="preco-antigo">R$ ${precoOriginalFormatado}</span> R$ ${precoFinalFormatado}</p>`;
                } else {
                    precoHTML = `<p class="card-preco">R$ ${precoFinalFormatado}</p>`;
                }

                card.innerHTML = `
                    <div class="card-img-container">
                        <img src="${acompanhamento.imagem}" alt="${acompanhamento.nome}" onerror="this.src='img/coxinha.png'">
                    </div>
                    <div class="card-body">
                        <h3 class="card-nome">${acompanhamento.nome}</h3>
                        ${precoHTML}
                        <button class="btn-adicionar" onclick="adicionarproduto('${acompanhamento.nome}', ${precoFinal}, 1)">
                            Adicionar a Sacola
                        </button>
                    </div>
                `;

                containeracomp.appendChild(card);
            });
        })
        .catch(err => { //se der erro ao carregar o cardápio
            console.error("Erro ao carregar o cardápio:", err);
            let container = document.getElementById("salgados");
            if (container) {
                container.innerHTML = "<p>Não foi possível carregar o cardápio no momento.</p>";
            }
        });
}

// Inicia a exibição do cardápio e do histórico ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
    mostrarcardapio();
    mostrarHistorico();

    // Fecha os modais ao clicar fora da caixa branca (conteúdo)
    window.addEventListener("click", (event) => {
        let modalResumo = document.getElementById("modal-resumo");
        let modalCadastro = document.getElementById("modal-cadastro");
        if (event.target === modalResumo) {
            fecharResumo();
        }
        if (event.target === modalCadastro) {
            fecharModalCadastro();
        }
    });

    // Fecha os modais ao pressionar a tecla Esc
    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            fecharResumo();
            fecharModalCadastro();
        }
    });
});

const API_BASE_URL = window.location.origin.startsWith('http') ? window.location.origin : 'http://localhost:3002';

// Função para abrir o modal de cadastro de usuário
function abrirModalCadastro() {
    let modal = document.getElementById("modal-cadastro");
    let feedback = document.getElementById("modal-cad-feedback");
    let form = document.getElementById("form-cadastro-modal");

    if (feedback) {
        feedback.style.display = "none";
        feedback.className = "modal-feedback";
        feedback.innerText = "";
    }
    if (form) {
        form.reset();
    }
    if (modal) {
        modal.style.display = "flex";
        let inputNome = document.getElementById("modal-cad-nome");
        if (inputNome) inputNome.focus();
    }
}

// Função para fechar o modal de cadastro de usuário
function fecharModalCadastro() {
    let modal = document.getElementById("modal-cadastro");
    if (modal) {
        modal.style.display = "none";
    }
}

// Função para cadastrar novo usuário no PostgreSQL via API
async function cadastrarUsuarioModal(event) {
    event.preventDefault();

    let btnSalvar = document.getElementById("btn-salvar-modal-cad");
    let feedback = document.getElementById("modal-cad-feedback");
    let nomeInput = document.getElementById("modal-cad-nome");
    let emailInput = document.getElementById("modal-cad-email");
    let senhaInput = document.getElementById("modal-cad-senha");

    let nome = nomeInput ? nomeInput.value.trim() : "";
    let email = emailInput ? emailInput.value.trim() : "";
    let senha = senhaInput ? senhaInput.value : "";

    if (!nome || !email || !senha) {
        feedback.className = "modal-feedback erro";
        feedback.innerText = "Por favor, preencha todos os campos.";
        feedback.style.display = "block";
        return;
    }

    btnSalvar.disabled = true;
    btnSalvar.innerText = "Cadastrando...";
    feedback.style.display = "none";

    try {
        const resposta = await fetch(`${API_BASE_URL}/api/usuarios`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nome, email, senha })
        });

        const dados = await resposta.json();

        if (resposta.status === 201 && dados.sucesso) {
            feedback.className = "modal-feedback sucesso";
            feedback.innerText = ` ${dados.mensagem || 'Usuário cadastrado com sucesso!'}`;
            feedback.style.display = "block";

            // Limpa o formulário
            document.getElementById("form-cadastro-modal").reset();

            // Fecha o modal após 1.5 segundo
            setTimeout(() => {
                fecharModalCadastro();
            }, 1500);
        } else {
            feedback.className = "modal-feedback erro";
            feedback.innerText = ` ${dados.mensagem || 'Erro ao registrar usuário.'}`;
            feedback.style.display = "block";
        }
    } catch (erro) {
        console.error("Erro ao conectar à API:", erro);
        feedback.className = "modal-feedback erro";
        feedback.innerText = " Não foi possível conectar ao servidor. Verifique se a API está rodando.";
        feedback.style.display = "block";
    } finally {
        btnSalvar.disabled = false;
        btnSalvar.innerText = "Salvar Cadastro";
    }
}