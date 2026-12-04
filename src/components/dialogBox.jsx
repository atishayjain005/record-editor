import { useState, useEffect, useId, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Flex, TextField } from "@radix-ui/themes";
import * as Dialog from "@radix-ui/react-dialog";

export const DialogBox = ({
  isOpen,
  onClose,
  restoreFocus,
  title,
  description,
  onSave,
  onDelete,
  initialValue,
}) => {
  const inputId = useId();
  const cancelRef = useRef(null);
  const [editedValue, setEditedValue] = useState(initialValue || "");

  useEffect(() => {
    setEditedValue(initialValue || "");
  }, [initialValue, isOpen]);

  const handleChange = (e) => {
    setEditedValue(e.target.value);
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!editedValue.trim()) return;
    onSave(editedValue.trim());
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Overlay
        className="dialog-overlay"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        }}
      />
      <Dialog.Content
        onOpenAutoFocus={(event) => { if (onDelete) { event.preventDefault(); cancelRef.current?.focus(); } }}
        onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus?.(); }}
        className="dialog-content"
        style={{
          backgroundColor: "white",
          padding: "20px",
          borderRadius: "8px",
          width: "min(400px, calc(100vw - 32px))",
          boxSizing: "border-box",
          maxHeight: "calc(100dvh - 32px)",
          overflowY: "auto",
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <Dialog.Title style={{ marginBottom: "10px" }}>{title}</Dialog.Title>
        <Dialog.Description size="2" mb="4">
          {description}
        </Dialog.Description>
        <form onSubmit={handleSave}>
        {onSave && (
          <label htmlFor={inputId}>Name
          <TextField.Input
            id={inputId}
            required
            maxLength={100}
            value={editedValue}
            onChange={handleChange}
            placeholder={initialValue || "---"}
            style={{ width: "100%", marginBottom: "10px" }}
          />
          </label>
        )}
        <Flex gap="3" mt="4" justify="end">
          <Button ref={cancelRef} type="button" variant="soft" color="gray" onClick={onClose}>
            Cancel
          </Button>
          {onSave && <Button type="submit" disabled={!editedValue.trim()}>Save</Button>}
          {onDelete && <Button type="button" onClick={onDelete}>Delete</Button>}
        </Flex>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
};

DialogBox.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  restoreFocus: PropTypes.func,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  onSave: PropTypes.func,
  onDelete: PropTypes.func,
  initialValue: PropTypes.string,
};
