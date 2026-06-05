let uploadedImageSrc = null;
let editModeCard = null;

function toggleAuthMode() {
    const login = document.getElementById('form-login');
    const register = document.getElementById('form-register');
    login.style.display = login.style.display === 'none' ? 'block' : 'none';
    register.style.display = register.style.display === 'none' ? 'block' : 'none';
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    document.getElementById('user-menu').style.display = viewId === 'view-auth' ? 'none' : 'flex';
}

function login() { showView('view-dashboard'); switchTab('todos'); }
function logout() { showView('view-auth'); }
function simulateRegister() { alert('Cadastro realizado com sucesso!'); toggleAuthMode(); }

function switchTab(type) {
    document.querySelectorAll('.tab-link').forEach(btn => btn.classList.remove('active'));
    document.getElementById('tab-' + (type === 'todos' ? 'todos' : type === 'perdido' ? 'perdidos' : type === 'achado' ? 'encontrados' : 'meus')).classList.add('active');

    const allCards = document.querySelectorAll('.item-card');
    allCards.forEach(c => {
        if (type === 'todos') c.style.display = 'flex';
        else if (type === 'meus') c.style.display = c.classList.contains('item-owner-me') ? 'flex' : 'none';
        else c.style.display = c.classList.contains('item-type-' + type) ? 'flex' : 'none';
    });
}

// --- COMUNICAÇÃO (CONTATO) ---
function abrirContato(nomeItem) {
    document.getElementById('contato-item-nome').innerText = nomeItem;
    document.getElementById('msg-texto').value = '';
    document.getElementById('modal-contato').style.display = 'flex';
}

function fecharContato() {
    document.getElementById('modal-contato').style.display = 'none';
}

function enviarMensagem() {
    const msg = document.getElementById('msg-texto').value;
    if(!msg) { alert('Digite uma mensagem primeiro.'); return; }
    alert('Mensagem enviada com sucesso! O responsável receberá uma notificação.');
    fecharContato();
}

// --- MARCAR COMO RESOLVIDO/DEVOLVIDO ---
function marcarResolvido(btn) {
    if(confirm("Parabéns! Confirmar que este item foi solucionado/devolvidoIsso irá arquivá-lo e ocultar as opções de edição e contato." )) {

        const card = btn.closest('.item-card');
        const badge = card.querySelector('.badge');
        
        // Altera o visual do card
        card.classList.add('resolvido');
        badge.className = 'badge badge-resolvido';
        badge.innerText = 'RESOLVIDO';
        
        // Substitui as ações do dono por uma mensagem de sucesso
        const actionsDiv = card.querySelector('.item-actions');
        actionsDiv.innerHTML = '<p style="color: var(--success); font-weight: 600; width: 100%; text-align: center; margin: 0; padding: 0.5rem 0;"><i class="fa-solid fa-check-circle"></i> Item Arquivado / Resolvido</p>';
        
        // Se tivesse área pública de contato, remove também
        const publicActions = card.querySelector('.item-public-actions');
        if(publicActions) publicActions.remove();
    }
}

// Formulário e Edição
function previewImage(event) {
    const input = event.target;
    if (input.files && input.files[0]) {
        const r = new FileReader();
        r.onload = function(e) {
            document.getElementById('image-preview').src = e.target.result;
            document.getElementById('image-preview').style.display = 'block';
            uploadedImageSrc = e.target.result;
            document.getElementById('upload-icon').style.display = 'none';
            document.getElementById('upload-text').style.display = 'none';
            document.getElementById('btn-remove-image').style.display = 'flex';
        }
        r.readAsDataURL(input.files[0]);
    }
}

function removeImage() {
    document.getElementById('upload-input').value = ""; document.getElementById('image-preview').style.display = 'none';
    uploadedImageSrc = null; document.getElementById('upload-icon').style.display = 'inline-block';
    document.getElementById('upload-text').style.display = 'block'; document.getElementById('btn-remove-image').style.display = 'none';
}

function goToStep(stepNumber) {
    document.querySelectorAll('.step-content').forEach(s => s.classList.remove('active'));
    for(let i=1; i<=3; i++) {
        let ind = document.getElementById('ind-'+i);
        if(i < stepNumber) { ind.classList.add('completed'); ind.classList.remove('active'); } 
        else if(i === stepNumber) { ind.classList.add('active'); ind.classList.remove('completed'); } 
        else { ind.classList.remove('active', 'completed'); }
    }
    document.getElementById('step-'+stepNumber).classList.add('active');
}

function iniciarCadastro() {
    editModeCard = null; 
    document.getElementById('form-main-title').innerText = "Registrar Novo Item";
    document.getElementById('btn-finalizar-registro').innerHTML = '<i class="fa-solid fa-check"></i> Publicar Item';
    document.getElementById('reg-tipo').value = 'perdido'; document.getElementById('reg-titulo').value = '';
    document.getElementById('reg-desc').value = ''; document.getElementById('reg-local').value = ''; document.getElementById('reg-data').value = '';
    removeImage(); goToStep(1); showView('view-register-item');
}

function excluirItem(btnElement) {
    if(confirm("Tem certeza que deseja excluir este registro permanentemente?")) {
        btnElement.closest('.item-card').remove();
        alert("Item excluído com sucesso!");
    }
}

function editarItem(btnElement) {
    editModeCard = btnElement.closest('.item-card');
    document.getElementById('reg-tipo').value = editModeCard.getAttribute('data-tipo');
    document.getElementById('reg-titulo').value = editModeCard.getAttribute('data-titulo');
    document.getElementById('reg-desc').value = editModeCard.getAttribute('data-desc');
    document.getElementById('reg-local').value = editModeCard.getAttribute('data-local');
    document.getElementById('reg-data').value = editModeCard.getAttribute('data-data');
    removeImage(); 
    document.getElementById('form-main-title').innerText = "Editar Item Publicado";
    document.getElementById('btn-finalizar-registro').innerHTML = '<i class="fa-solid fa-save"></i> Salvar Alterações';
    goToStep(1); showView('view-register-item');
}

async function finishRegistration() {
    const novoItem = {
        tipo: document.getElementById('reg-tipo').value,
        titulo: document.getElementById('reg-titulo').value || 'Item Sem Título',
        descricao: document.getElementById('reg-desc').value || 'Sem descrição.',
        local: document.getElementById('reg-local').value || 'Não informado',
        data: document.getElementById('reg-data').value
    };

    try {
        const resposta = await fetch('http://localhost:3000/api/itens', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(novoItem)
        });

        if (resposta.ok) {
            alert('Novo item publicado no servidor com sucesso!');
        }
    } catch (erro) {
        console.error("Erro ao salvar:", erro);
        alert('Falha ao conectar com o servidor.');
    }
}