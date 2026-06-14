/**
 * Trattoria SOLE - 共通JavaScript (main.js)
 * ページのインタラクション、スムーズな画面遷移、および予約フォームのバリデーションを制御します。
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. ページ読み込み時のフェードイン効果
  // ==========================================
  // ページがロードされたら body に 'loaded' クラスを追加し、
  // opacity（不透明度）を 0 から 1 へフェードインさせます。
  setTimeout(() => {
    document.body.classList.add('loaded');
  }, 100);

  // ==========================================
  // 2. スムーズなページ遷移（フェードアウト）
  // ==========================================
  // ナビゲーション等のリンクをクリックした際、
  // すぐに切り替えず、一度画面をフェードアウトさせてから遷移します。
  const links = document.querySelectorAll('a');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      const target = link.getAttribute('target');

      // 以下の場合は通常の遷移を行います：
      // - 外部リンク (httpで始まるが自サイトではない場合)
      // - target="_blank" (別タブで開く場合)
      // - ページ内リンク (アンカーリンク: #で始まる場合)
      // - 予約ボタンなどで遷移しない動作
      if (
        !href || 
        href.startsWith('#') || 
        href.startsWith('tel:') || 
        href.startsWith('mailto:') || 
        target === '_blank' ||
        href.includes('javascript:void(0)')
      ) {
        return;
      }

      // 通常のリンク遷移を一時的にキャンセルします
      e.preventDefault();

      // 画面をフェードアウトさせるために 'fade-out' クラスを追加
      document.body.classList.add('fade-out');

      // CSSの遷移アニメーション時間（0.5秒）に合わせて、0.5秒後にページを移動します
      setTimeout(() => {
        window.location.href = href;
      }, 500);
    });
  });

  // ==========================================
  // 3. スマートフォン用ナビゲーションメニューの開閉
  // ==========================================
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('is-active');
      
      // メニューが開いているときはアイコンを変更するなどの処理（ハンバーガー ☰ ⇄ ✕）
      if (navMenu.classList.contains('is-active')) {
        menuToggle.innerHTML = '✕';
      } else {
        menuToggle.innerHTML = '☰';
      }
    });

    // リンクをクリックしたらメニューを自動で閉じる
    const menuLinks = navMenu.querySelectorAll('a');
    menuLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-active');
        menuToggle.innerHTML = '☰';
      });
    });
  }

  // ==========================================
  // 4. 予約フォームのバリデーション（入力チェック）
  // ==========================================
  const reserveForm = document.getElementById('reservation-form');
  
  if (reserveForm) {
    const fields = {
      date: document.getElementById('res-date'),
      time: document.getElementById('res-time'),
      guests: document.getElementById('res-guests'),
      name: document.getElementById('res-name'),
      tel: document.getElementById('res-tel'),
      email: document.getElementById('res-email'),
      course: document.getElementById('res-course')
    };

    // 各入力項目からフォーカスが外れた時（blur）に、リアルタイムで個別チェック
    Object.keys(fields).forEach(key => {
      const field = fields[key];
      if (field) {
        field.addEventListener('blur', () => {
          validateField(field, key);
        });
        // 入力中のエラー消去用（inputイベント）
        field.addEventListener('input', () => {
          clearError(field);
        });
      }
    });

    // 送信ボタンクリック時の全体バリデーション
    reserveForm.addEventListener('submit', (e) => {
      e.preventDefault(); // デフォルトの送信処理をストップ

      let isFormValid = true;

      // すべての項目を検証
      Object.keys(fields).forEach(key => {
        const field = fields[key];
        if (field) {
          const isValid = validateField(field, key);
          if (!isValid) {
            isFormValid = false;
          }
        }
      });

      // エラーがなければ、デモ用の完了モーダル（ポップアップ）を表示
      if (isFormValid) {
        showSuccessModal();
      } else {
        // エラーがある最初の項目へスクロール移動
        const firstInvalid = reserveForm.querySelector('.is-invalid');
        if (firstInvalid) {
          firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
          firstInvalid.focus();
        }
      }
    });

    /**
     * 各入力フィールドのバリデーション実行関数
     * @param {HTMLElement} field - 検証対象の入力要素
     * @param {string} type - フィールドの種類（key）
     * @returns {boolean} - 検証結果（真偽値）
     */
    function validateField(field, type) {
      const val = field.value.trim();
      let isValid = true;
      let errorMsg = '';

      // 1. 必須項目のチェック（アレルギー・要望以外は必須とします）
      if (type !== 'reqs' && val === '') {
        isValid = false;
        errorMsg = 'この項目は入力必須です。';
      } else {
        // 2. 個別の詳細形式チェック
        if (type === 'date') {
          // 本日より前の日付が選択されていないかチェック
          const selectedDate = new Date(val);
          const today = new Date();
          // 時刻情報をクリアして日付のみで比較
          today.setHours(0,0,0,0);
          selectedDate.setHours(0,0,0,0);

          if (selectedDate < today) {
            isValid = false;
            errorMsg = '本日以降の日付をご選択ください。';
          }
        } 
        else if (type === 'email') {
          // メールアドレスの簡易正規表現パターンチェック
          const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
          if (!emailPattern.test(val)) {
            isValid = false;
            errorMsg = '正しいメールアドレスの形式で入力してください。 (例: sole@example.com)';
          }
        } 
        else if (type === 'tel') {
          // 電話番号のパターンチェック（数字、ハイフン、7〜11桁程度）
          const telPattern = /^(0[0-9]{1,4}-?[0-9]{1,4}-?[0-9]{3,4})$/;
          if (!telPattern.test(val)) {
            isValid = false;
            errorMsg = '正しい電話番号の形式で入力してください。 (例: 03-1234-5678)';
          }
        }
      }

      // 結果を画面に反映
      if (!isValid) {
        showError(field, errorMsg);
      } else {
        clearError(field);
      }

      return isValid;
    }

    // エラーメッセージの表示処理
    function showError(field, message) {
      field.classList.add('is-invalid');
      const errorDiv = field.parentElement.querySelector('.error-message');
      if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
      }
    }

    // エラーメッセージのクリア処理
    function clearError(field) {
      field.classList.remove('is-invalid');
      const errorDiv = field.parentElement.querySelector('.error-message');
      if (errorDiv) {
        errorDiv.textContent = '';
        errorDiv.style.display = 'none';
      }
    }

    // デモ用送信成功モーダルの表示とリセット
    function showSuccessModal() {
      const modal = document.getElementById('success-modal');
      if (modal) {
        modal.classList.add('is-active');

        // フォームのリセット
        reserveForm.reset();

        // 閉じるボタンの動作
        const closeModalBtn = document.getElementById('close-modal');
        if (closeModalBtn) {
          closeModalBtn.addEventListener('click', () => {
            modal.classList.remove('is-active');
          });
        }

        // 背景クリックでも閉じる
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            modal.classList.remove('is-active');
          }
        });
      }
    }
  }
});
