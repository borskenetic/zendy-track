function initBulkSelect({ formId, selectAllId, countId, buttonId, confirmMessage, actions }) {
    const form = document.getElementById(formId);
    const selectAll = document.getElementById(selectAllId);
    const countEl = document.getElementById(countId);

    const resolvedActions = Array.isArray(actions) && actions.length
        ? actions
        : [{ buttonId, confirmMessage }];

    const buttons = resolvedActions
        .map((action) => ({
            el: document.getElementById(action.buttonId),
            confirmMessage: action.confirmMessage,
        }))
        .filter((action) => action.el);

    if (!form || !countEl || buttons.length === 0) {
        return;
    }

    const boxes = () => Array.from(document.querySelectorAll('.row-select[form="' + formId + '"]'));

    function sync() {
        const all = boxes();
        const selected = all.filter((box) => box.checked);

        countEl.textContent = selected.length === 0 ? 'None selected' : selected.length + ' selected';
        buttons.forEach((action) => {
            action.el.disabled = selected.length === 0;
        });

        if (selectAll) {
            selectAll.disabled = all.length === 0;
            selectAll.checked = all.length > 0 && selected.length === all.length;
            selectAll.indeterminate = selected.length > 0 && selected.length < all.length;
        }
    }

    document.addEventListener('change', (event) => {
        const target = event.target;
        if (target.classList && target.classList.contains('row-select') && target.getAttribute('form') === formId) {
            sync();
        }
    });

    if (selectAll) {
        selectAll.addEventListener('change', () => {
            boxes().forEach((box) => {
                box.checked = selectAll.checked;
            });
            sync();
        });
    }

    form.addEventListener('submit', (event) => {
        const count = boxes().filter((box) => box.checked).length;
        const submitter = event.submitter;
        const action = buttons.find((item) => item.el === submitter) || buttons[0];
        const messageFn = action.confirmMessage || ((selectedCount) => 'Continue with ' + selectedCount + ' selected item' + (selectedCount === 1 ? '' : 's') + '?');

        if (count === 0 || !window.confirm(messageFn(count))) {
            event.preventDefault();
        }
    });

    sync();
}
