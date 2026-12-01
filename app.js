(() => {
  'use strict';

  /* ====================================================================
     UTILITÁRIOS GERAIS
     ==================================================================== */
  const Utils = {
    escapeHTML(value) {
      if (value === null || value === undefined) return '';
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    },

    todayISO() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    },

    addDaysISO(isoDate, days) {
      const [y, m, d] = isoDate.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      date.setDate(date.getDate() + days);
      const yr = date.getFullYear();
      const mo = String(date.getMonth() + 1).padStart(2, '0');
      const da = String(date.getDate()).padStart(2, '0');
      return `${yr}-${mo}-${da}`;
    },

    formatDateBR(isoDate) {
      if (!isoDate || !isoDate.includes('-')) return '-';
      const [y, m, d] = isoDate.split('-');
      return `${d}/${m}/${y}`;
    },

    fallbackCover(title = 'B. Dalton') {
      const clean = encodeURIComponent(title.slice(0, 26));
      return `https://placehold.co/240x360/143628/FAF8F5?text=${clean}`;
    },

    maskCPF(value) {
      return value
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    },

    maskPhone(value) {
      const digits = value.replace(/\D/g, '').slice(0, 11);
      if (digits.length <= 10) {
        return digits
          .replace(/(\d{2})(\d)/, '($1) $2')
          .replace(/(\d{4})(\d)/, '$1-$2');
      }
      return digits
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
    }
  };

  /* ====================================================================
     MÓDULO STORE: PERSISTÊNCIA E REGRAS DE NEGÓCIO (localStorage)
     ==================================================================== */
  const Store = {
    KEYS: {
      BOOKS: 'bdalton_books_v1',
      USERS: 'bdalton_users_v1',
      LOANS: 'bdalton_loans_v1',
      SEEDED: 'bdalton_seeded_v1'
    },

    DOM_CASMURRO_COVER: 'https://m.media-amazon.com/images/I/61x1ZHomWUL.jpg',

    state: {
      books: [],
      users: [],
      loans: []
    },

    init() {
      const isSeeded = localStorage.getItem(this.KEYS.SEEDED);
      if (!isSeeded) {
        this.seedInitialData();
        return;
      }

      try {
        this.state.books = JSON.parse(localStorage.getItem(this.KEYS.BOOKS)) || [];
        this.state.users = JSON.parse(localStorage.getItem(this.KEYS.USERS)) || [];
        this.state.loans = JSON.parse(localStorage.getItem(this.KEYS.LOANS)) || [];

        // Atualiza automaticamente a capa antiga quebrada do Dom Casmurro caso já esteja salva no localStorage
        let updated = false;
        this.state.books.forEach((book) => {
          if (book.id === 'bd-bk-1' && book.cover !== this.DOM_CASMURRO_COVER) {
            book.cover = this.DOM_CASMURRO_COVER;
            updated = true;
          }
        });
        this.state.loans.forEach((loan) => {
          if (loan.bookId === 'bd-bk-1' && loan.bookCover !== this.DOM_CASMURRO_COVER) {
            loan.bookCover = this.DOM_CASMURRO_COVER;
            updated = true;
          }
        });
        if (updated) {
          this.save();
        }
      } catch (err) {
        console.error('Falha ao ler localStorage:', err);
        this.seedInitialData();
      }
    },

    save() {
      localStorage.setItem(this.KEYS.BOOKS, JSON.stringify(this.state.books));
      localStorage.setItem(this.KEYS.USERS, JSON.stringify(this.state.users));
      localStorage.setItem(this.KEYS.LOANS, JSON.stringify(this.state.loans));
    },

    seedInitialData() {
      const today = Utils.todayISO();
      const lastWeek = Utils.addDaysISO(today, -9);
      const twoDaysAgo = Utils.addDaysISO(today, -2);
      const nextWeek = Utils.addDaysISO(today, 7);

      this.state.books = [
        {
          id: 'bd-bk-1',
          title: 'Dom Casmurro',
          author: 'Machado de Assis',
          genre: 'Literatura Brasileira',
          quantity: 4,
          cover: this.DOM_CASMURRO_COVER,
          synopsis: 'A célebre narrativa de Bento Santiago sobre suas memórias de juventude, o amor por Capitu e a dúvida que atravessa séculos da literatura brasileira.'
        },
        {
          id: 'bd-bk-2',
          title: '1984',
          author: 'George Orwell',
          genre: 'Ficção Distópica',
          quantity: 3,
          cover: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
          synopsis: 'Em uma sociedade vigiada pelo Grande Irmão, Winston Smith desafia o controle totalitário da verdade e da linguagem.'
        },
        {
          id: 'bd-bk-3',
          title: 'Cem Anos de Solidão',
          author: 'Gabriel García Márquez',
          genre: 'Realismo Mágico',
          quantity: 2,
          cover: 'https://covers.openlibrary.org/b/isbn/9780060883287-L.jpg',
          synopsis: 'A saga épica de sete gerações da família Buendía na mítica aldeia de Macondo.'
        },
        {
          id: 'bd-bk-4',
          title: 'O Pequeno Príncipe',
          author: 'Antoine de Saint-Exupéry',
          genre: 'Clássico Universal',
          quantity: 5,
          cover: 'https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg',
          synopsis: 'Uma fábula poética sobre amizade, afeto e o olhar essencial sobre a vida.'
        },
        {
          id: 'bd-bk-5',
          title: 'Clean Code',
          author: 'Robert C. Martin',
          genre: 'Engenharia de Software',
          quantity: 2,
          cover: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg',
          synopsis: 'Princípios, padrões e boas práticas para escrever código legível, sustentável e elegante.'
        },
        {
          id: 'bd-bk-6',
          title: 'A Hora da Estrela',
          author: 'Clarice Lispector',
          genre: 'Literatura Brasileira',
          quantity: 0,
          cover: 'https://covers.openlibrary.org/b/isbn/9788532508126-L.jpg',
          synopsis: 'A história delicada e comovente de Macabéa, datilógrafa alagoana no Rio de Janeiro.'
        }
      ];

      this.state.users = [
        {
          id: 'bd-usr-1',
          cardNumber: 'BD-2026-001',
          name: 'Clara Monteiro',
          email: 'clara.monteiro@usp.br',
          cpf: '384.912.048-11',
          phone: '(11) 98412-3091',
          category: 'Pesquisador'
        },
        {
          id: 'bd-usr-2',
          cardNumber: 'BD-2026-002',
          name: 'Rafael Albuquerque',
          email: 'rafael.albuquerque@etec.sp.gov.br',
          cpf: '491.205.778-40',
          phone: '(15) 99741-8820',
          category: 'Estudante'
        },
        {
          id: 'bd-usr-3',
          cardNumber: 'BD-2026-003',
          name: 'Beatriz Drummond',
          email: 'beatriz.drummond@gmail.com',
          cpf: '275.619.830-05',
          phone: '(11) 99104-5562',
          category: 'Leitor Geral'
        }
      ];

      this.state.loans = [
        {
          id: 'bd-ln-1',
          bookId: 'bd-bk-1',
          userId: 'bd-usr-1',
          bookTitle: 'Dom Casmurro',
          bookAuthor: 'Machado de Assis',
          bookCover: this.DOM_CASMURRO_COVER,
          userName: 'Clara Monteiro',
          userCard: 'BD-2026-001',
          loanDate: today,
          returnDate: nextWeek,
          status: 'Em aberto'
        },
        {
          id: 'bd-ln-2',
          bookId: 'bd-bk-5',
          userId: 'bd-usr-2',
          bookTitle: 'Clean Code',
          bookAuthor: 'Robert C. Martin',
          bookCover: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg',
          userName: 'Rafael Albuquerque',
          userCard: 'BD-2026-002',
          loanDate: lastWeek,
          returnDate: twoDaysAgo,
          status: 'Devolvido'
        }
      ];

      this.save();
      localStorage.setItem(this.KEYS.SEEDED, 'true');
    },

    generateNextCardNumber() {
      const year = new Date().getFullYear();
      const nextIndex = this.state.users.length + 1;
      return `BD-${year}-${String(nextIndex).padStart(3, '0')}`;
    },

    findBookByTitleAndAuthor(title, author) {
      const normTitle = title.trim().toLowerCase();
      const normAuthor = author.trim().toLowerCase();
      return this.state.books.find(
        (b) =>
          b.title.trim().toLowerCase() === normTitle &&
          b.author.trim().toLowerCase().includes(normAuthor)
      );
    },

    addBook({ title, author, genre, quantity, cover, synopsis }) {
      const existing = this.findBookByTitleAndAuthor(title, author);
      if (existing) {
        existing.quantity += Number(quantity);
        this.save();
        return { book: existing, incremented: true };
      }

      const newBook = {
        id: `bd-bk-${Date.now()}`,
        title: title.trim(),
        author: author.trim(),
        genre: genre.trim() || 'Geral',
        quantity: Number(quantity),
        cover: cover && cover.trim() ? cover.trim() : Utils.fallbackCover(title),
        synopsis: synopsis && synopsis.trim()
          ? synopsis.trim()
          : 'Obra incorporada ao acervo literário oficial da B. Dalton.'
      };

      this.state.books.unshift(newBook);
      this.save();
      return { book: newBook, incremented: false };
    },

    addUser({ name, email, cpf, phone, category }) {
      const newUser = {
        id: `bd-usr-${Date.now()}`,
        cardNumber: this.generateNextCardNumber(),
        name: name.trim(),
        email: email.trim(),
        cpf: cpf.trim(),
        phone: phone.trim(),
        category
      };
      this.state.users.unshift(newUser);
      this.save();
      return newUser;
    },

    registerLoan({ bookId, userId, loanDate, dueDate }) {
      const book = this.state.books.find((b) => b.id === bookId);
      const user = this.state.users.find((u) => u.id === userId);

      if (!book || book.quantity <= 0) {
        throw new Error('Exemplar indisponível no acervo.');
      }
      if (!user) {
        throw new Error('Selecione um membro válido.');
      }
      if (dueDate < loanDate) {
        throw new Error('A data de devolução não pode ser anterior à retirada.');
      }

      book.quantity -= 1;

      const newLoan = {
        id: `bd-ln-${Date.now()}`,
        bookId: book.id,
        userId: user.id,
        bookTitle: book.title,
        bookAuthor: book.author,
        bookCover: book.cover,
        userName: user.name,
        userCard: user.cardNumber,
        loanDate,
        returnDate: dueDate,
        status: 'Em aberto'
      };

      this.state.loans.unshift(newLoan);
      this.save();
      return newLoan;
    },

    returnLoan(loanId) {
      const loan = this.state.loans.find((l) => l.id === loanId);
      if (!loan || loan.status === 'Devolvido') return null;

      loan.status = 'Devolvido';
      loan.returnDate = Utils.todayISO();

      const book = this.state.books.find((b) => b.id === loan.bookId);
      if (book) {
        book.quantity += 1;
      }

      this.save();
      return loan;
    }
  };

  /* ====================================================================
     MÓDULO API: INTEGRAÇÃO COM GOOGLE BOOKS API
     ==================================================================== */
  const API = {
    async searchGoogleBooks(query) {
      const endpoint = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=12&printType=books`;
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Falha ao consultar o catálogo mundial.');
      }
      const data = await response.json();
      const items = data.items || [];

      return items.map((item) => {
        const info = item.volumeInfo || {};
        const rawThumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
        const secureCover = rawThumb
          ? rawThumb.replace(/^http:\/\//i, 'https://')
          : Utils.fallbackCover(info.title || 'Obra Mundial');

        return {
          googleId: item.id,
          title: info.title || 'Título não informado',
          author: Array.isArray(info.authors) ? info.authors.join(', ') : 'Autor desconhecido',
          genre: Array.isArray(info.categories) ? info.categories[0] : 'Literatura Internacional',
          cover: secureCover,
          synopsis: info.description || 'Sinopse não disponibilizada pela editora no catálogo internacional.'
        };
      });
    }
  };

  /* ====================================================================
     MÓDULO UI: RENDERIZAÇÃO, INTERAÇÕES E TOASTS
     ==================================================================== */
  const UI = {
    searchMode: 'local',
    globalResults: [],
    loanStatusFilter: 'todos',

    toast(message, type = 'success') {
      const stack = document.getElementById('toast-stack');
      const el = document.createElement('div');
      el.className = `toast-item ${type}`;

      const iconName =
        type === 'error' ? 'alert-circle' : type === 'warning' ? 'alert-triangle' : 'check-circle-2';

      el.innerHTML = `
        <i data-lucide="${iconName}" style="width:18px;height:18px;flex-shrink:0;"></i>
        <span>${Utils.escapeHTML(message)}</span>
      `;

      stack.appendChild(el);
      if (window.lucide) lucide.createIcons({ root: el });

      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateX(16px)';
        el.style.transition = 'all 0.25s ease';
        setTimeout(() => el.remove(), 260);
      }, 3600);
    },

    updateSidebarStats() {
      const totalExemplares = Store.state.books.reduce((sum, b) => sum + Number(b.quantity), 0);
      const openLoans = Store.state.loans.filter((l) => l.status === 'Em aberto').length;

      document.getElementById('stat-exemplares').textContent = totalExemplares;
      document.getElementById('stat-abertos').textContent = openLoans;
    },

    populateGenreFilter() {
      const select = document.getElementById('filtro-genero-acervo');
      const current = select.value;
      const genres = [...new Set(Store.state.books.map((b) => b.genre))].sort();

      select.innerHTML = '<option value="todos">Gênero: Todos</option>';
      genres.forEach((genre) => {
        const opt = document.createElement('option');
        opt.value = genre;
        opt.textContent = genre;
        select.appendChild(opt);
      });

      if (genres.includes(current)) {
        select.value = current;
      }
    },

    renderLocalCatalog() {
      const container = document.getElementById('acervo-grid-container');
      const query = document.getElementById('input-busca-local').value.trim().toLowerCase();
      const statusFilter = document.getElementById('filtro-status-acervo').value;
      const genreFilter = document.getElementById('filtro-genero-acervo').value;

      const filtered = Store.state.books.filter((book) => {
        const matchesText =
          !query ||
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.genre.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === 'todos' ||
          (statusFilter === 'disponiveis' && book.quantity > 0) ||
          (statusFilter === 'esgotados' && book.quantity === 0);

        const matchesGenre = genreFilter === 'todos' || book.genre === genreFilter;

        return matchesText && matchesStatus && matchesGenre;
      });

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="empty-box" style="grid-column: 1 / -1;">
            <i data-lucide="book-x"></i>
            <h3>Nenhuma obra encontrada nas estantes</h3>
            <p>Tente ajustar os filtros ou pesquise no Catálogo Mundial do Google Books.</p>
          </div>
        `;
        if (window.lucide) lucide.createIcons({ root: container });
        return;
      }

      container.innerHTML = filtered
        .map((book) => {
          const available = book.quantity > 0;
          const badgeHtml = available
            ? `<span class="badge badge-available"><span class="badge-dot"></span>No Acervo (${book.quantity} disp.)</span>`
            : `<span class="badge badge-exhausted"><span class="badge-dot"></span>Esgotado na Biblioteca</span>`;

          const fallback = Utils.fallbackCover(book.title);

          return `
            <article class="book-card">
              <div class="book-cover-stage">
                <span class="book-genre-tag">${Utils.escapeHTML(book.genre)}</span>
                <img
                  src="${Utils.escapeHTML(book.cover)}"
                  alt="Capa de ${Utils.escapeHTML(book.title)}"
                  class="book-cover-img"
                  onerror="this.onerror=null;this.src='${fallback}';"
                >
              </div>
              <div class="book-body">
                <h3 class="book-title">${Utils.escapeHTML(book.title)}</h3>
                <p class="book-author">por ${Utils.escapeHTML(book.author)}</p>
                <p class="book-synopsis">${Utils.escapeHTML(book.synopsis)}</p>
                <div class="book-footer">
                  ${badgeHtml}
                  ${
                    available
                      ? `<button type="button" class="btn btn-outline btn-sm" data-quick-loan="${Utils.escapeHTML(book.id)}">
                          Emprestar
                        </button>`
                      : ''
                  }
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      if (window.lucide) lucide.createIcons({ root: container });
    },

    renderGlobalResults(results) {
      const container = document.getElementById('acervo-grid-container');
      this.globalResults = results;

      if (!results || results.length === 0) {
        container.innerHTML = `
          <div class="empty-box" style="grid-column: 1 / -1;">
            <i data-lucide="globe"></i>
            <h3>Explore milhões de títulos no Catálogo Mundial</h3>
            <p>Digite o nome de qualquer obra ou autor na barra acima e clique em "Buscar no Catálogo Mundial".</p>
          </div>
        `;
        if (window.lucide) lucide.createIcons({ root: container });
        return;
      }

      container.innerHTML = results
        .map((item, idx) => {
          const inLibrary = Store.findBookByTitleAndAuthor(item.title, item.author);
          const fallback = Utils.fallbackCover(item.title);

          const statusBadge = inLibrary
            ? `<span class="badge badge-available"><span class="badge-dot"></span>Já existe na B. Dalton (${inLibrary.quantity} disp.)</span>`
            : `<span class="badge badge-gold">Catálogo Mundial</span>`;

          const actionBtn = inLibrary
            ? `<button type="button" class="btn btn-outline btn-sm" data-import-global="${idx}">
                +1 Exemplar
              </button>`
            : `<button type="button" class="btn btn-primary btn-sm" data-import-global="${idx}">
                + Adicionar ao Acervo B. Dalton
              </button>`;

          return `
            <article class="book-card">
              <div class="book-cover-stage">
                <span class="book-genre-tag">${Utils.escapeHTML(item.genre)}</span>
                <img
                  src="${Utils.escapeHTML(item.cover)}"
                  alt="Capa de ${Utils.escapeHTML(item.title)}"
                  class="book-cover-img"
                  onerror="this.onerror=null;this.src='${fallback}';"
                >
              </div>
              <div class="book-body">
                <h3 class="book-title">${Utils.escapeHTML(item.title)}</h3>
                <p class="book-author">por ${Utils.escapeHTML(item.author)}</p>
                <p class="book-synopsis">${Utils.escapeHTML(item.synopsis)}</p>
                <div class="book-footer">
                  ${statusBadge}
                  ${actionBtn}
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      if (window.lucide) lucide.createIcons({ root: container });
    },

    renderLoanDeskSelects() {
      const bookSelect = document.getElementById('loan-book-select');
      const userSelect = document.getElementById('loan-user-select');

      const availableBooks = Store.state.books.filter((b) => b.quantity > 0);

      bookSelect.innerHTML = '<option value="">Selecione um livro disponível...</option>';
      availableBooks.forEach((b) => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = `${b.title} — ${b.author} (${b.quantity} disp.)`;
        bookSelect.appendChild(opt);
      });

      userSelect.innerHTML = '<option value="">Selecione um membro leitor...</option>';
      Store.state.users.forEach((u) => {
        const opt = document.createElement('option');
        opt.value = u.id;
        opt.textContent = `${u.name} (${u.cardNumber})`;
        userSelect.appendChild(opt);
      });
    },

    renderHistoryTable() {
      const tbody = document.getElementById('tabela-historico-body');
      const search = document.getElementById('input-busca-historico').value.trim().toLowerCase();
      const filter = this.loanStatusFilter;

      const filtered = Store.state.loans.filter((loan) => {
        const matchesFilter = filter === 'todos' || loan.status === filter;
        const matchesQuery =
          !search ||
          loan.bookTitle.toLowerCase().includes(search) ||
          loan.bookAuthor.toLowerCase().includes(search) ||
          loan.userName.toLowerCase().includes(search) ||
          loan.userCard.toLowerCase().includes(search);

        return matchesFilter && matchesQuery;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align:center;padding:2.5rem;color:var(--ink-muted);">
              Nenhum registro de empréstimo encontrado para os critérios selecionados.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = filtered
        .map((loan) => {
          const isOpen = loan.status === 'Em aberto';
          const fallback = Utils.fallbackCover(loan.bookTitle);

          const dateDisplay = isOpen
            ? `<span class="date-expected" title="Previsão de entrega">Prev. ${Utils.formatDateBR(loan.returnDate)}</span>`
            : `<span class="date-actual" title="Data efetiva da devolução">${Utils.formatDateBR(loan.returnDate)}</span>`;

          const statusBadge = isOpen
            ? `<span class="badge badge-open"><span class="badge-dot"></span>Em aberto</span>`
            : `<span class="badge badge-returned"><span class="badge-dot"></span>Devolvido</span>`;

          const actionHtml = isOpen
            ? `<button type="button" class="btn btn-return" data-return-loan="${Utils.escapeHTML(loan.id)}">
                <i data-lucide="corner-down-left"></i>
                Registrar Devolução
              </button>`
            : `<span style="font-size:0.78rem;color:var(--ink-muted);">Concluído</span>`;

          return `
            <tr>
              <td>
                <div class="loan-book-cell">
                  <img
                    src="${Utils.escapeHTML(loan.bookCover)}"
                    alt=""
                    class="loan-thumb"
                    onerror="this.onerror=null;this.src='${fallback}';"
                  >
                  <strong style="color:var(--ink-primary);">${Utils.escapeHTML(loan.bookTitle)}</strong>
                </div>
              </td>
              <td style="color:var(--ink-secondary);">${Utils.escapeHTML(loan.bookAuthor)}</td>
              <td>
                <div style="font-weight:600;">${Utils.escapeHTML(loan.userName)}</div>
                <span class="card-number-tag">${Utils.escapeHTML(loan.userCard)}</span>
              </td>
              <td>${Utils.formatDateBR(loan.loanDate)}</td>
              <td>${dateDisplay}</td>
              <td>${statusBadge}</td>
              <td style="text-align:right;">${actionHtml}</td>
            </tr>
          `;
        })
        .join('');

      if (window.lucide) lucide.createIcons({ root: tbody });
    },

    renderMembers() {
      const container = document.getElementById('members-cards-container');
      const countLabel = document.getElementById('members-count-label');
      const nextCardCode = Store.generateNextCardNumber();

      document.getElementById('preview-card-code').textContent = nextCardCode;
      countLabel.textContent = Store.state.users.length;

      if (Store.state.users.length === 0) {
        container.innerHTML = `
          <div class="empty-box" style="grid-column: 1 / -1;">
            <i data-lucide="users"></i>
            <h3>Nenhum leitor credenciado</h3>
            <p>Utilize o formulário ao lado para emitir a primeira carteirinha B. Dalton.</p>
          </div>
        `;
        if (window.lucide) lucide.createIcons({ root: container });
        return;
      }

      container.innerHTML = Store.state.users
        .map((user) => {
          const activeLoans = Store.state.loans.filter(
            (l) => l.userId === user.id && l.status === 'Em aberto'
          ).length;

          return `
            <article class="member-card">
              <div class="member-card-top">
                <div>
                  <span class="card-number-tag">${Utils.escapeHTML(user.cardNumber)}</span>
                  <h3 class="member-name" style="margin-top:0.35rem;">${Utils.escapeHTML(user.name)}</h3>
                </div>
                <span class="badge badge-gold">${Utils.escapeHTML(user.category)}</span>
              </div>

              <div class="member-details">
                <span><i data-lucide="mail"></i> ${Utils.escapeHTML(user.email)}</span>
                <span><i data-lucide="credit-card"></i> CPF: ${Utils.escapeHTML(user.cpf)}</span>
                <span><i data-lucide="phone"></i> ${Utils.escapeHTML(user.phone)}</span>
              </div>

              <div style="margin-top:auto;padding-top:0.75rem;border-top:1px solid var(--border-hairline);display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:0.78rem;color:var(--ink-muted);">Posse atual:</span>
                ${
                  activeLoans > 0
                    ? `<span class="badge badge-open">${activeLoans} livro(s) emprestado(s)</span>`
                    : `<span class="badge badge-available">Nenhum pendente</span>`
                }
              </div>
            </article>
          `;
        })
        .join('');

      if (window.lucide) lucide.createIcons({ root: container });
    },

    refreshAll() {
      this.updateSidebarStats();
      this.populateGenreFilter();
      if (this.searchMode === 'local') {
        this.renderLocalCatalog();
      } else {
        this.renderGlobalResults(this.globalResults);
      }
      this.renderLoanDeskSelects();
      this.renderHistoryTable();
      this.renderMembers();
    }
  };

  /* ====================================================================
     MÓDULO ROUTER: NAVEGAÇÃO ENTRE VISÕES DA SIDEBAR
     ==================================================================== */
  const Router = {
    navigate(routeId) {
      document.querySelectorAll('.nav-item').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.route === routeId);
      });

      document.querySelectorAll('.view-section').forEach((sec) => {
        sec.classList.toggle('active', sec.id === `view-${routeId}`);
      });

      // Fecha menu mobile se estiver aberto
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebar-backdrop').classList.remove('open');

      UI.refreshAll();
    }
  };

  /* ====================================================================
     INICIALIZAÇÃO E BINDING DE EVENTOS
     ==================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    Store.init();

    // Define datas padrão no Balcão de Empréstimos
    const today = Utils.todayISO();
    document.getElementById('loan-date-input').value = today;
    document.getElementById('loan-due-input').value = Utils.addDaysISO(today, 7);

    UI.refreshAll();
    if (window.lucide) lucide.createIcons();

    // Navegação Sidebar
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => Router.navigate(btn.dataset.route));
    });

    // Menu Mobile
    document.getElementById('btn-mobile-menu').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-backdrop').classList.add('open');
    });

    document.getElementById('sidebar-backdrop').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebar-backdrop').classList.remove('open');
    });

    // Alternância entre Busca Local e Google Books API
    document.querySelectorAll('.mode-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const mode = pill.dataset.searchMode;
        UI.searchMode = mode;

        document.querySelectorAll('.mode-pill').forEach((p) => {
          p.classList.toggle('active', p.dataset.searchMode === mode);
        });

        const localControls = document.getElementById('local-search-controls');
        const globalForm = document.getElementById('form-busca-global');

        if (mode === 'local') {
          localControls.style.display = 'grid';
          globalForm.style.display = 'none';
          UI.renderLocalCatalog();
        } else {
          localControls.style.display = 'none';
          globalForm.style.display = 'grid';
          UI.renderGlobalResults(UI.globalResults);
        }
      });
    });

    // Filtros em Tempo Real no Acervo Local
    document.getElementById('input-busca-local').addEventListener('input', () => UI.renderLocalCatalog());
    document.getElementById('filtro-status-acervo').addEventListener('change', () => UI.renderLocalCatalog());
    document.getElementById('filtro-genero-acervo').addEventListener('change', () => UI.renderLocalCatalog());

    document.getElementById('btn-limpar-filtros').addEventListener('click', () => {
      document.getElementById('input-busca-local').value = '';
      document.getElementById('filtro-status-acervo').value = 'todos';
      document.getElementById('filtro-genero-acervo').value = 'todos';
      UI.renderLocalCatalog();
    });

    // Busca Global via Google Books API
    document.getElementById('form-busca-global').addEventListener('submit', async (e) => {
      e.preventDefault();
      const query = document.getElementById('input-busca-global').value.trim();
      if (!query) {
        UI.toast('Digite o nome de um livro ou autor para pesquisar.', 'warning');
        return;
      }

      const btn = document.getElementById('btn-executar-busca-global');
      const container = document.getElementById('acervo-grid-container');
      btn.disabled = true;
      container.innerHTML = `
        <div class="empty-box" style="grid-column: 1 / -1;">
          <i data-lucide="loader-2"></i>
          <h3>Consultando o Catálogo Mundial...</h3>
          <p>Buscando edições, capas e sinopses para "${Utils.escapeHTML(query)}".</p>
        </div>
      `;
      if (window.lucide) lucide.createIcons({ root: container });

      try {
        const results = await API.searchGoogleBooks(query);
        UI.renderGlobalResults(results);
        if (results.length === 0) {
          UI.toast('Nenhum resultado encontrado no Google Books.', 'warning');
        }
      } catch (err) {
        UI.toast(err.message, 'error');
        UI.renderGlobalResults([]);
      } finally {
        btn.disabled = false;
      }
    });

    // Delegação de Ações nos Cards do Acervo (Emprestar rápido ou Importar do Google Books)
    document.getElementById('acervo-grid-container').addEventListener('click', (e) => {
      const quickLoanBtn = e.target.closest('[data-quick-loan]');
      if (quickLoanBtn) {
        const bookId = quickLoanBtn.dataset.quickLoan;
        Router.navigate('emprestimos');
        document.getElementById('loan-book-select').value = bookId;
        return;
      }

      const importBtn = e.target.closest('[data-import-global]');
      if (importBtn) {
        const idx = Number(importBtn.dataset.importGlobal);
        const item = UI.globalResults[idx];
        if (!item) return;

        const result = Store.addBook({
          title: item.title,
          author: item.author,
          genre: item.genre,
          quantity: 1,
          cover: item.cover,
          synopsis: item.synopsis
        });

        UI.refreshAll();
        UI.toast(
          result.incremented
            ? `+1 exemplar adicionado para "${result.book.title}".`
            : `"${result.book.title}" incorporado ao acervo B. Dalton!`
        );
      }
    });

    // Balcão de Empréstimos: Registrar Retirada
    document.getElementById('form-novo-emprestimo').addEventListener('submit', (e) => {
      e.preventDefault();
      const bookId = document.getElementById('loan-book-select').value;
      const userId = document.getElementById('loan-user-select').value;
      const loanDate = document.getElementById('loan-date-input').value;
      const dueDate = document.getElementById('loan-due-input').value;

      try {
        const loan = Store.registerLoan({ bookId, userId, loanDate, dueDate });
        UI.refreshAll();
        document.getElementById('loan-book-select').value = '';
        document.getElementById('loan-user-select').value = '';
        UI.toast(`Empréstimo de "${loan.bookTitle}" registrado com sucesso.`);
      } catch (err) {
        UI.toast(err.message, 'error');
      }
    });

    // Filtros do Histórico de Empréstimos
    document.getElementById('loan-status-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-loan-filter]');
      if (!pill) return;
      UI.loanStatusFilter = pill.dataset.loanFilter;
      document.querySelectorAll('.filter-pill').forEach((p) => {
        p.classList.toggle('active', p === pill);
      });
      UI.renderHistoryTable();
    });

    document.getElementById('input-busca-historico').addEventListener('input', () => {
      UI.renderHistoryTable();
    });

    // Registrar Devolução na Tabela
    document.getElementById('tabela-historico-body').addEventListener('click', (e) => {
      const returnBtn = e.target.closest('[data-return-loan]');
      if (!returnBtn) return;

      const loanId = returnBtn.dataset.returnLoan;
      const loan = Store.returnLoan(loanId);
      if (loan) {
        UI.refreshAll();
        UI.toast(`Devolução de "${loan.bookTitle}" concluída (+1 no estoque).`);
      }
    });

    // Portal do Leitor: Máscaras e Preview em Tempo Real
    const memberNameInput = document.getElementById('member-name');
    const memberCategoryInput = document.getElementById('member-category');
    const memberCpfInput = document.getElementById('member-cpf');
    const memberPhoneInput = document.getElementById('member-phone');

    memberNameInput.addEventListener('input', () => {
      document.getElementById('preview-card-name').textContent =
        memberNameInput.value.trim() || 'Nome do Leitor';
    });

    memberCategoryInput.addEventListener('change', () => {
      document.getElementById('preview-card-category').textContent = memberCategoryInput.value;
    });

    memberCpfInput.addEventListener('input', () => {
      memberCpfInput.value = Utils.maskCPF(memberCpfInput.value);
    });

    memberPhoneInput.addEventListener('input', () => {
      memberPhoneInput.value = Utils.maskPhone(memberPhoneInput.value);
    });

    // Cadastro de Novo Membro com Validação
    document.getElementById('form-novo-membro').addEventListener('submit', (e) => {
      e.preventDefault();

      const name = memberNameInput.value.trim();
      const email = document.getElementById('member-email').value.trim();
      const cpf = memberCpfInput.value.trim();
      const phone = memberPhoneInput.value.trim();
      const category = memberCategoryInput.value;

      // Limpa erros anteriores
      ['name', 'email', 'cpf', 'phone'].forEach((field) => {
        document.getElementById(`err-member-${field}`).textContent = '';
        document.getElementById(`member-${field}`).classList.remove('is-invalid');
      });

      let valid = true;

      if (name.length < 3) {
        document.getElementById('err-member-name').textContent = 'Informe o nome completo.';
        memberNameInput.classList.add('is-invalid');
        valid = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById('err-member-email').textContent = 'Informe um e-mail válido.';
        document.getElementById('member-email').classList.add('is-invalid');
        valid = false;
      }

      if (cpf.replace(/\D/g, '').length < 11) {
        document.getElementById('err-member-cpf').textContent = 'CPF incompleto (11 dígitos).';
        memberCpfInput.classList.add('is-invalid');
        valid = false;
      }

      if (phone.replace(/\D/g, '').length < 10) {
        document.getElementById('err-member-phone').textContent = 'Telefone com DDD inválido.';
        memberPhoneInput.classList.add('is-invalid');
        valid = false;
      }

      if (!valid) {
        UI.toast('Verifique os campos destacados no formulário.', 'warning');
        return;
      }

      const created = Store.addUser({ name, email, cpf, phone, category });
      e.target.reset();
      document.getElementById('preview-card-name').textContent = 'Nome do Leitor';
      document.getElementById('preview-card-category').textContent = 'Leitor Geral';
      UI.refreshAll();
      UI.toast(`Carteirinha ${created.cardNumber} emitida para ${created.name}!`);
    });

    // Cadastrar Novo Livro Manualmente + Preview de Capa
    const bookTitleInput = document.getElementById('book-title-input');
    const bookCoverInput = document.getElementById('book-cover-input');
    const coverPreviewImg = document.getElementById('new-book-cover-preview');

    const updateCoverPreview = () => {
      const url = bookCoverInput.value.trim();
      const title = bookTitleInput.value.trim() || 'B. Dalton';
      coverPreviewImg.src = url || Utils.fallbackCover(title);
    };

    bookTitleInput.addEventListener('input', updateCoverPreview);
    bookCoverInput.addEventListener('input', updateCoverPreview);
    coverPreviewImg.addEventListener('error', () => {
      coverPreviewImg.src = Utils.fallbackCover(bookTitleInput.value.trim() || 'B. Dalton');
    });

    document.getElementById('btn-reset-book-form').addEventListener('click', () => {
      setTimeout(updateCoverPreview, 10);
    });

    document.getElementById('form-cadastrar-livro').addEventListener('submit', (e) => {
      e.preventDefault();

      const title = bookTitleInput.value.trim();
      const author = document.getElementById('book-author-input').value.trim();
      const genre = document.getElementById('book-genre-input').value.trim();
      const quantity = parseInt(document.getElementById('book-qty-input').value, 10);
      const cover = bookCoverInput.value.trim();
      const synopsis = document.getElementById('book-synopsis-input').value.trim();

      if (!title || !author || !genre || isNaN(quantity) || quantity < 1) {
        UI.toast('Preencha título, autor, gênero e uma quantidade válida.', 'error');
        return;
      }

      const res = Store.addBook({ title, author, genre, quantity, cover, synopsis });
      e.target.reset();
      document.getElementById('book-qty-input').value = 2;
      updateCoverPreview();
      UI.refreshAll();
      UI.toast(
        res.incremented
          ? `Estoque de "${res.book.title}" atualizado!`
          : `Obra "${res.book.title}" catalogada com sucesso!`
      );
      Router.navigate('acervo');
    });
  });
})();