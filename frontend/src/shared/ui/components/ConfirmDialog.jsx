import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
    Typography,
    Box
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';

/**
 * Reusable Confirmation Dialog Component
 * 
 * @param {boolean} open - Whether the dialog is open
 * @param {string} title - Dialog title (default: "Confirm Action")
 * @param {string} content - Dialog description content
 * @param {function} onConfirm - Callback when user confirms
 * @param {function} onCancel - Callback when user cancels
 * @param {string} confirmText - Text for confirm button (default: "Confirm")
 * @param {string} cancelText - Text for cancel button (default: "Cancel")
 * @param {string} confirmColor - Color of confirm button ('primary', 'error', 'warning', etc.) (default: 'error')
 */
const ConfirmDialog = ({
    open,
    title = 'Confirm Action',
    content,
    onConfirm,
    onCancel,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    confirmColor = 'error'
}) => {
    return (
        <Dialog
            open={open}
            onClose={onCancel}
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
            PaperProps={{
                sx: { borderRadius: 3, p: 1, minWidth: 320 }
            }}
        >
            <DialogTitle id="confirm-dialog-title" component="div" sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {confirmColor === 'error' && (
                    <WarningIcon color="error" />
                )}
                <Typography variant="h6" fontWeight={700}>
                    {String(title || 'Confirm Action')}
                </Typography>
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="confirm-dialog-description" sx={{ color: 'text.primary' }}>
                    {String(content || 'Are you sure you want to proceed?')}
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button
                    onClick={onCancel}
                    color="inherit"
                    variant="text"
                    sx={{ fontWeight: 600, borderRadius: 2 }}
                >
                    {cancelText}
                </Button>
                <Button
                    onClick={onConfirm}
                    color={confirmColor}
                    variant="contained"
                    autoFocus
                    disableElevation
                    sx={{ fontWeight: 600, borderRadius: 2, px: 3 }}
                >
                    {confirmText}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ConfirmDialog;
