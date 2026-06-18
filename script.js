// Aguarda a página carregar completamente
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('nav ul');

    // Quando clicar no botão do menu, adiciona ou remove a classe 'active'
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.classList.toggle('active');
    });

    // Fecha o menu se o usuário clicar em qualquer link
    document.querySelectorAll('nav ul li a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuToggle.classList.remove('active');
        });
    });
});




// ====== CONTROLE DE HORÁRIO DINÂMICO MUNDO DOS PETS ======
function atualizarStatusLoja() {
    const statusLoja = document.getElementById('status-loja-dinamico');
    const statusBanho = document.getElementById('status-banho-tosa');
    
    // TRAVA DE SEGURANÇA: Se não encontrar esses elementos (ou seja, nas outras páginas), 
    // o código para aqui e não exibe erros no navegador.
    if (!statusLoja || !statusBanho) return;

    const agora = new Date();
    const diaSemana = agora.getDay(); // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
    const horaAtual = agora.getHours();
    const minutoAtual = agora.getMinutes();
    
    // Converte a hora atual em minutos totais para facilitar o cálculo
    const minutosAgora = (horaAtual * 60) + minutoAtual;
    const minutosAbertura = (9 * 60) + 30; // 09:30
    const minutosFechamento = (18 * 60) + 30; // 18:30

    // 1. VERIFICAÇÃO DA LOJA FÍSICA (Segunda a Sábado, das 09:30 às 18:30)
    const ehDiaUtil = diaSemana >= 1 && diaSemana <= 6; // Segunda(1) a Sábado(6)
    const ehHorarioFuncionamento = minutosAgora >= minutosAbertura && minutosAgora < minutosFechamento;

    if (ehDiaUtil && ehHorarioFuncionamento) {
        statusLoja.innerHTML = `<span class="badge-aberto">🟢 Aberto agora!</span> Venha nos visitar em Santa Rosa até às 18:30.`;
    } else {
        let mensagemFechado = `<span class="badge-fechado">🔴 Fechado no momento</span>`;
        if (diaSemana === 0) {
            mensagemFechado += ` — Abrimos amanhã às 09:30.`;
        } else if (minutosAgora >= minutosFechamento) {
            mensagemFechado += ` — Abrimos amanhã às 09:30.`;
        } else {
            mensagemFechado += ` — Abrimos hoje às 09:30.`;
        }
        statusLoja.innerHTML = mensagemFechado;
    }

    // 2. VERIFICAÇÃO DO BANHO E TOSA (Quarta=3, Sexta=5, Sábado=6)
    if (diaSemana === 3 || diaSemana === 5 || diaSemana === 6) {
        statusBanho.innerHTML = `✨ <strong>Banho & Tosa:</strong> Hoje é dia de atendimento! Traga seu pet ou agende pelo WhatsApp.`;
        statusBanho.className = "banho-hoje";
    } else {
        statusBanho.innerHTML = `📅 <strong>Banho & Tosa:</strong> Agende o horário do seu pet para Quarta, Sexta ou Sábado.`;
        statusBanho.className = "banho-espera";
    }
}

// Executa assim que a página carrega
document.addEventListener('DOMContentLoaded', () => {
    // Mantém a função original do menu hambúrguer rodando aqui se você já tiver colocado
    
    atualizarStatusLoja();
    // Atualiza a cada 30 segundos para manter o horário preciso sem precisar dar F5
    setInterval(atualizarStatusLoja, 30000);
});




// ==========================================================================
// COMPORTAMENTO LOGÍSTICO DA CESTA E INTEGRAÇÃO COM WHATSAPP
// Gerencia a adição de itens e envia o pedido formatado para o WhatsApp.
// ==========================================================================

// CONFIGURAÇÃO: Coloque o seu número do WhatsApp aqui (Apenas números: Código do país + DDD + Número)
const numeroWhatsApp = "5521998180009"; 

let cesta = [];

document.addEventListener('DOMContentLoaded', () => {
    configurarBotoesCardapio();
    configurarBotaoFinalizar();
});

function configurarBotoesCardapio() {
    const botoesAdicionar = document.querySelectorAll('.btn-adicionar');
    botoesAdicionar.forEach(botao => {
        botao.addEventListener('click', (e) => {
            const cardProduto = e.target.closest('.produto-card');
            const id = parseInt(cardProduto.getAttribute('data-id'));
            const nome = cardProduto.getAttribute('data-nome');
            const preco = parseFloat(cardProduto.getAttribute('data-preco'));
            
            adicionarAoCarrinho(id, nome, preco);
        });
    });
}

function adicionarAoCarrinho(id, nome, preco) {
    const itemExistente = cesta.find(item => item.id === id);
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        cesta.push({ id, nome, preco, quantidade: 1 });
    }
    atualizarInterfaceCesta();
}

// Altera a quantidade (+1 ou -1) diretamente de dentro da cesta
function alterarQuantidade(id, mudanca) {
    const item = cesta.find(item => item.id === id);
    if (item) {
        item.quantidade += mudanca;
        if (item.quantidade <= 0) {
            cesta = cesta.filter(item => item.id !== id);
        }
    }
    atualizarInterfaceCesta();
}

function atualizarInterfaceCesta() {
    const containerItens = document.getElementById('cesta-itens');
    const exibicaoTotal = document.getElementById('valor-total');
    const btnFinalizar = document.getElementById('btn-finalizar');
    
    containerItens.innerHTML = '';
    
    if (cesta.length === 0) {
        containerItens.innerHTML = '<p class="cesta-vazia">Sua cesta está vazia.</p>';
        exibicaoTotal.innerText = 'R$ 0,00';
        btnFinalizar.disabled = true;
        return;
    }
    
    let subtotalGeral = 0;
    btnFinalizar.disabled = false;

    cesta.forEach(item => {
        const custoTotalItem = item.preco * item.quantidade;
        subtotalGeral += custoTotalItem;

        const divItem = document.createElement('div');
        divItem.classList.add('cesta-item');
        divItem.innerHTML = `
            <div class="item-detalhes">
                <h4>${item.nome}</h4>
                <span>R$ ${custoTotalItem.toFixed(2).replace('.', ',')}</span>
            </div>
            <div class="item-controles">
                <button class="btn-qtd" onclick="alterarQuantidade(${item.id}, -1)">-</button>
                <span class="qtd-num">${item.quantidade}</span>
                <button class="btn-qtd" onclick="alterarQuantidade(${item.id}, 1)">+</button>
            </div>
        `;
        containerItens.appendChild(divItem);
    });

    exibicaoTotal.innerText = `R$ ${subtotalGeral.toFixed(2).replace('.', ',')}`;
}

// Configura o clique no botão Finalizar Pedido
function configurarBotaoFinalizar() {
    const btnFinalizar = document.getElementById('btn-finalizar');
    
    btnFinalizar.addEventListener('click', () => {
        if (cesta.length === 0) return;

        // 1. Monta o cabeçalho do texto
        let textoMensagem = `Olá, gostaria de fazer um pedido na *Mundo Dos Pets*! 🌊🥪\n\n`;
        textoMensagem += `*ITENS DO PEDIDO:*\n`;
        
        let total = 0;

        // 2. Lista os produtos da lista, pulando linha e aplicando negritos
        cesta.forEach(item => {
            const totalItem = item.preco * item.quantidade;
            total += totalItem;
            textoMensagem += `▪️ ${item.quantidade}x ${item.nome} - R$ ${totalItem.toFixed(2).replace('.', ',')}\n`;
        });

        // 3. Adiciona o valor total geral
        textoMensagem += `\n*Total Geral: R$ ${total.toFixed(2).replace('.', ',')}*`;

        // 4. Codifica o texto para o padrão que a internet aceita (substitui espaços por códigos, etc)
        const textoFormatadoUri = encodeURIComponent(textoMensagem);

        // 5. Cria o link oficial da API do WhatsApp
        const urlWhatsApp = `https://api.whatsapp.com/send?phone=${numeroWhatsApp}&text=${textoFormatadoUri}`;

        // 6. Abre o chat do WhatsApp em uma nova aba do navegador
        window.open(urlWhatsApp, '_blank');
    });
}



// RELACIONADO A COMPRAS E PEDIDOS ONLINE (FUTURO)

document.addEventListener('DOMContentLoaded', () => {
    // Array para armazenar os itens do carrinho
    let carrinho = [];
    
    // Seletores do DOM
    const cestaItens = document.getElementById('cesta-itens');
    const valorTotalEl = document.getElementById('valor-total');
    const btnFinalizar = document.getElementById('btn-finalizar');
    
    // Substitua pelo número de WhatsApp real da sua loja (com DDI e DDD, sem espaços ou traços)
    const numeroWhatsApp = '5521999999999';

    // 1. Adicionar evento de clique em todos os botões "Adicionar à Cesta"
    // Usamos event delegation no body ou document para pegar itens criados via JS (do 3 ao 100)
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-adicionar')) {
            const card = e.target.closest('.produto-card');
            const id = card.dataset.id;
            const nome = card.dataset.nome;
            const preco = parseFloat(card.dataset.preco);

            adicionarAoCarrinho(id, nome, preco);
        }
    });

    // 2. Função para adicionar ou incrementar produto no carrinho
    function adicionarAoCarrinho(id, nome, preco) {
        const itemExistente = carrinho.find(item => item.id === id);

        if (itemExistente) {
            itemExistente.quantidade += 1;
        } else {
            carrinho.push({ id, nome, preco, quantidade: 1 });
        }

        atualizarCesta();
    }

    // 3. Função para aumentar ou diminuir a quantidade na cesta
    function alterarQuantidade(id, delta) {
        const itemIndex = carrinho.findIndex(item => item.id === id);

        if (itemIndex > -1) {
            carrinho[itemIndex].quantidade += delta;

            // Se a quantidade chegar a zero, remove o item
            if (carrinho[itemIndex].quantidade <= 0) {
                carrinho.splice(itemIndex, 1);
            }
        }

        atualizarCesta();
    }

    // 4. Delegação de eventos para os botões de + e - dentro da cesta
    cestaItens.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-menos')) {
            alterarQuantidade(e.target.dataset.id, -1);
        } else if (e.target.classList.contains('btn-mais')) {
            alterarQuantidade(e.target.dataset.id, 1);
        }
    });

    // 5. Função para renderizar a cesta no HTML e calcular totais
    function atualizarCesta() {
        cestaItens.innerHTML = '';
        let total = 0;

        if (carrinho.length === 0) {
            cestaItens.innerHTML = '<p class="cesta-vazia">Seu carrinho está vazio.</p>';
            btnFinalizar.disabled = true;
        } else {
            btnFinalizar.disabled = false;

            carrinho.forEach(item => {
                total += item.preco * item.quantidade;

                const divItem = document.createElement('div');
                divItem.classList.add('cesta-item');

                divItem.innerHTML = `
                    <div class="item-detalhes">
                        <h4>${item.nome}</h4>
                        <span>R$ ${(item.preco * item.quantidade).toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div class="item-controles">
                        <button class="btn-qtd btn-menos" data-id="${item.id}">-</button>
                        <span class="qtd-num">${item.quantidade}</span>
                        <button class="btn-qtd btn-mais" data-id="${item.id}">+</button>
                    </div>
                `;
                cestaItens.appendChild(divItem);
            });
        }

        // Atualiza o valor total na interface
        valorTotalEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }

    // 6. Enviar pedido via WhatsApp
    btnFinalizar.addEventListener('click', () => {
        if (carrinho.length === 0) return;

        let mensagem = "Olá! Gostaria de finalizar meu pedido da loja Mundo dos Pets:\n\n";
        let total = 0;

        carrinho.forEach(item => {
            const subtotal = item.preco * item.quantidade;
            total += subtotal;
            mensagem += `▪️ ${item.quantidade}x ${item.nome} - R$ ${subtotal.toFixed(2).replace('.', ',')}\n`;
        });

        mensagem += `\n*Total do Pedido: R$ ${total.toFixed(2).replace('.', ',')}*`;

        // Codifica o texto para formato de URL e abre o WhatsApp Web/App
        const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`;
        window.open(urlWhatsApp, '_blank');
    });
});