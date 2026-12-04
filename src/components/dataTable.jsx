import { useState, useEffect, useRef } from "react";
import { Button, Heading } from "@radix-ui/themes";
import { DialogBox } from "./dialogBox";

export default function DataTable() {
  const triggerRef = useRef(null);
  const headingRef = useRef(null);
  const [announcement, setAnnouncement] = useState("");
  const closeDialogs = () => {
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);

  };
  const [tData, setTData] = useState([]);
  const [editedIndex, setEditedIndex] = useState(null);
  const [editedName, setEditedName] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);

  const [request, setRequest] = useState(0);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 15000);
    setStatus("loading");
    async function load() {
      try {
        const response = await fetch("https://assets.alippo.com/catalog/static/data.json", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Request failed");
        const rows = await response.json();
        if (!Array.isArray(rows) || !rows.every(row =>
          row && typeof row === "object" && !Array.isArray(row) &&
          ["name", "city", "age", "pinCode"].every(key =>
            row[key] == null || ["string", "number"].includes(typeof row[key]))
        )) throw new Error("Invalid records");
        if (active) {
          setTData(rows);
          setStatus("ready");
        }
      } catch {
        if (active) setStatus("error");
      } finally {
        clearTimeout(timeout);
      }
    }
    load();
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [request]);

  const handleEdit = (index, name) => {
    triggerRef.current = document.activeElement;
    setEditedIndex(index);
    setEditedName(String(name ?? ""));
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (newValue) => {
    if (editedIndex === null || !newValue.trim()) return;
    setTData(rows => rows.map((row, index) => index === editedIndex ? { ...row, name: newValue.trim() } : row));
    setIsEditModalOpen(false);
    setEditedIndex(null);
  };

  const handleDelete = (index) => {
    triggerRef.current = document.activeElement;
    setDeleteIndex(index);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (deleteIndex === null) return;
    setTData(rows => rows.filter((_, index) => index !== deleteIndex));
    setAnnouncement(`Record ${deleteIndex + 1} deleted for this session.`);
    triggerRef.current = headingRef.current;
    setIsDeleteModalOpen(false);
    setDeleteIndex(null);
  };

  return (
    <main className="records-panel">
          <Heading as="h1" ref={headingRef} tabIndex={-1}>Data entry</Heading>
          <p role="status">{announcement}</p>
          <p>Changes are temporary and reset when you reload this page.</p>
          {status === "loading" && <p role="status">Loading records…</p>}
          {status === "error" && <div role="alert"><p>Could not load records. Please try again.</p><Button onClick={() => setRequest(value => value + 1)}>Retry</Button></div>}
          {status === "ready" && tData.length === 0 && <p role="status">No records to display.</p>}
          {status === "ready" && tData.length > 0 && (
            <div className="table-scroll" role="region" aria-label="Records table" tabIndex={0}>
              <table>
                <caption>Records — {tData.length} total</caption>
                <thead><tr>{["S.no.", "Name", "City", "Age", "Pincode", "Actions"].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
                <tbody>{tData.map(({ name, city, age, pinCode }, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <th scope="row">{name ?? "—"}</th>
                    <td>{city ?? "—"}</td>
                    <td>{age ?? "—"}</td>
                    <td>{pinCode ?? "—"}</td>
                    <td><div className="row-actions">
                      <Button color="indigo" variant="soft" aria-label={`Edit record ${index + 1}`} onClick={() => handleEdit(index, name)}>Edit</Button>
                      <Button color="crimson" variant="soft" aria-label={`Delete record ${index + 1}`} onClick={() => handleDelete(index)}>Delete</Button>
                    </div></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
          <DialogBox
            isOpen={isEditModalOpen}
            onClose={closeDialogs}
            restoreFocus={() => triggerRef.current?.focus()}
            title="Edit Name"
            description="Make changes to the name."
            onSave={handleSaveEdit}
            initialValue={editedName}
          />
          <DialogBox
            isOpen={isDeleteModalOpen}
            onClose={closeDialogs}
            restoreFocus={() => triggerRef.current?.focus()}
            title="Delete Confirmation"
            description={`Are you sure you want to delete entry no. ${
              deleteIndex + 1
            }?`}
            onDelete={confirmDelete}
          />
    </main>
  );
}
