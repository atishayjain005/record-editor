import { useState, useEffect, useRef } from "react";
import {
  Grid,
  Box,
  Container,
  Button,
  Heading,
  Section,
  Separator,
} from "@radix-ui/themes";
import { DialogBox } from "./dialogBox";

export default function DataTable() {
  const triggerRef = useRef(null);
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
    const updatedData = [...tData];
    updatedData.splice(deleteIndex, 1);
    setTData(updatedData);
    setIsDeleteModalOpen(false);
    setDeleteIndex(null);
  };

  return (
    <Section style={{ backgroundColor: "rgb(239, 239, 239)" }}>
      <Container size="4">
        <Box
          style={{
            backgroundColor: "rgb(244, 251, 255)",
            padding: "3em",
            borderRadius: "2em",
            boxShadow: "rgba(149, 157, 165, 0.2) 0px 8px 24px",
          }}
        >
          <Heading as="h1">Data entry</Heading>
          <p>Changes are temporary and reset when you reload this page.</p>
          {status === "loading" && <p role="status">Loading records…</p>}
          {status === "error" && <div role="alert"><p>Could not load records. Please try again.</p><Button onClick={() => setRequest(value => value + 1)}>Retry</Button></div>}
          {status === "ready" && tData.length === 0 && <p role="status">No records to display.</p>}
          <Grid className="table-header" columns="6" gap="3" width="auto">
            <Heading color="indigo">S.no.</Heading>
            <Heading color="indigo">Name</Heading>
            <Heading color="indigo">City</Heading>
            <Heading color="indigo">Age</Heading>
            <Heading color="indigo">Pincode</Heading>
            <Heading color="indigo">Actions</Heading>
          </Grid>
          <Separator my="3" size="4" />
          {status === "ready" && tData &&
            tData.map((userData, index) => {
              const { name, city, age, pinCode } = userData;
              return (
                <Box key={index}>
                  <Grid columns="6" gap="3" width="auto" align="center">
                    <Box>{index + 1}</Box>
                    <Box>{name || "---"}</Box>
                    <Box>{city || "---"}</Box>
                    <Box>{age || "---"}</Box>
                    <Box>{pinCode || "---"}</Box>
                    <Box>
                      <Button
                        color="indigo"
                        size="3"
                        variant="soft"
                        onClick={() => handleEdit(index, name)}
                        mr="3"
                      >
                        Edit
                      </Button>
                      <Button
                        color="crimson"
                        size="3"
                        variant="soft"
                        onClick={() => handleDelete(index)}
                      >
                        Delete
                      </Button>
                    </Box>
                  </Grid>
                  {index !== tData.length - 1 && <Separator my="3" size="4" />}
                </Box>
              );
            })}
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
        </Box>
      </Container>
    </Section>
  );
}
