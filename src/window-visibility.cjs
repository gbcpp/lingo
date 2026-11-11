// Focus transitions during show/restore can emit blur before Windows activates us.
function createWindowVisibility(window, app, { platform = process.platform, shouldHide = () => true } = {}) {
    let presenting = false, focused = false, blurTimer;
    const cancelBlur = () => { clearTimeout(blurTimer); blurTimer = undefined; };
    window.on('focus', () => { focused = true; cancelBlur(); });
    window.on('hide', cancelBlur);
    window.on('closed', cancelBlur);
    window.on('blur', () => {
        cancelBlur();
        if (presenting || !focused || !shouldHide()) return;
        blurTimer = setTimeout(() => {
            if (!window.isDestroyed() && !window.isFocused() && shouldHide()) window.hide();
        }, 150);
    });
    return {
        show() {
            cancelBlur();
            focused = false;
            presenting = true;
            const raise = platform === 'win32' && !window.isAlwaysOnTop();
            try {
                if (window.isMinimized()) window.restore();
                if (raise) window.setAlwaysOnTop(true);
                window.show();
                if (platform === 'darwin') app.focus({ steal: true });
                if (platform === 'win32') window.moveTop();
                window.focus();
            } finally {
                if (raise) window.setAlwaysOnTop(false);
                focused = window.isFocused();
                presenting = false;
            }
        },
    };
}

module.exports = { createWindowVisibility };
