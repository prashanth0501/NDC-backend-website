import { useEffect, useState } from "react";
import {
  Box,
  Flex,
  Spinner,
  Input,
  Text,
} from "@chakra-ui/react";
import { toast } from "react-toastify";
import { MdDelete, MdAdd, MdEdit, MdPeople, MdSave } from "react-icons/md";

import { 
  GRANTABLE_PAGES, 
  rolePreset, 
  DEPARTMENT_SCOPED_ROLES,
  PROGRAMME_CODES,
  ROLES
} from "../config/adminPages";
import { PrimaryButton, GhostButton, IconBtn, EditorHeader, Panel, SubtleCard, Callout } from "../components/editorKit";

type Permission = {
  page: string;
  read: boolean;
  write: boolean;
};

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  permissions?: Permission[];
  createdAt: string;
};

// Turn a user's stored permissions array into a quick { pageKey: {read,write} } map.
const permMap = (permissions: Permission[] = []) =>
  permissions.reduce((acc: any, p: Permission) => {
    acc[p.page] = { read: !!p.read, write: !!p.write };
    return acc;
  }, {});

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("ndc_admin_token");
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isCustomRole, setIsCustomRole] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "faculty",
    department: "",
    permissions: rolePreset("faculty"),
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [isCustomDept, setIsCustomDept] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`http://localhost:5001/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        toast.success("User deleted");
        fetchUsers();
      } else {
        toast.error(data.message || "Failed to delete user");
      }
    } catch (e) {
      toast.error("Error deleting user");
    }
  };
  
  const openNewUserModal = () => {
    setEditingUser(null);
    setFormData({ 
      name: "", 
      email: "", 
      password: "", 
      role: "faculty", 
      department: "",
      permissions: rolePreset("faculty"),
    });
    setIsCustomRole(false);
    setIsCustomDept(false);
    setIsOpen(true);
  };
  
  const openEditUserModal = (u: User) => {
    setEditingUser(u);
    
    // Normalize permissions: ensure we have entries for all grantable pages
    const currentPerms = u.permissions && u.permissions.length > 0 
      ? GRANTABLE_PAGES.map((pg) => {
          const hit = (u.permissions || []).find((x) => x.page === pg.key);
          return {
            page: pg.key,
            read: hit ? !!hit.read : false,
            write: hit ? !!hit.write : false,
          };
        })
      : rolePreset(u.role || "faculty");
      
    setFormData({ 
      name: u.name, 
      email: u.email, 
      password: "", 
      role: u.role, 
      department: u.department || "",
      permissions: currentPerms,
    });
    
    setIsCustomRole(!ROLES.includes(u.role));

    // Check if the user's department is in the known list
    const defaultDepts = PROGRAMME_CODES;
    const knownDepts = Array.from(new Set([...defaultDepts, ...users.map((user) => user.department).filter(Boolean)]));
    if (u.department && !knownDepts.includes(u.department)) {
      setIsCustomDept(true);
    } else {
      setIsCustomDept(false);
    }
    
    setIsOpen(true);
  };
  
  const handleRoleChange = (newRole: string) => {
    setFormData(prev => ({
      ...prev,
      role: newRole,
      permissions: rolePreset(newRole),
      department: DEPARTMENT_SCOPED_ROLES.includes(newRole) ? prev.department : "",
    }));
  };

  const togglePerm = (pageKey: string, kind: "read" | "write", checked: boolean) => {
    setFormData(prev => {
      const map = permMap(prev.permissions);
      const cur = map[pageKey] || { read: false, write: false };
      const next = { ...cur, [kind]: checked };
      
      // write implies read
      if (kind === "write" && checked) next.read = true;
      if (kind === "read" && !checked) next.write = false;
      
      map[pageKey] = next;
      
      return {
        ...prev,
        permissions: GRANTABLE_PAGES.map((pg) => ({
          page: pg.key,
          read: map[pg.key]?.read || false,
          write: map[pg.key]?.write || false,
        })),
      };
    });
  };

  const handleSaveUser = async () => {
    if (!formData.name || !formData.email) {
      toast.error("Name and email are required");
      return;
    }
    if (!editingUser && !formData.password) {
      toast.error("Password is required for new users");
      return;
    }
    if (DEPARTMENT_SCOPED_ROLES.includes(formData.role) && !formData.department) {
      toast.error("Department is required for this role");
      return;
    }
    
    setIsSaving(true);
    
    const url = editingUser 
      ? `http://localhost:5001/api/users/${editingUser._id}`
      : "http://localhost:5001/api/users";
      
    const method = editingUser ? "PUT" : "POST";
    
    const payload = { ...formData };
    if (editingUser && !payload.password) {
      delete (payload as any).password;
    }
    
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(editingUser ? "User updated" : "User created");
        setIsOpen(false);
        fetchUsers();
      } else {
        toast.error(data.message || "Operation failed");
      }
    } catch (e) {
      toast.error("Network error");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <Flex p={10} justify="center">
        <Spinner size="xl" />
      </Flex>
    );
  }

  const isAdminRole = formData.role === "admin";
  const currentMap = permMap(formData.permissions);

  // Merge default departments with any custom ones found in existing users
  const defaultDepartments = PROGRAMME_CODES;
  const uniqueDepartments = Array.from(new Set(users.map(u => u.department).filter(Boolean))) as string[];
  const departmentOptions = Array.from(new Set([...defaultDepartments, ...uniqueDepartments]));

  return (
    <Box p={6} position="relative" minH="100vh">
      <Flex justify="space-between" align="flex-start" mb={6} gap={4}>
        <Box flex="1">
          <EditorHeader 
            title="User Management" 
            subtitle="Manage admin panel access and permissions" 
            icon={MdPeople} 
          />
        </Box>
        <PrimaryButton icon={MdAdd} onClick={openNewUserModal} mt="-20px">
          Add User
        </PrimaryButton>
      </Flex>

      <Panel p={0}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #E2E8F0" }}>
              <th style={{ padding: "12px" }}>Name</th>
              <th style={{ padding: "12px" }}>Email</th>
              <th style={{ padding: "12px" }}>Role</th>
              <th style={{ padding: "12px" }}>Department</th>
              <th style={{ padding: "12px" }}>Created</th>
              <th style={{ padding: "12px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} style={{ borderBottom: "1px solid #E2E8F0" }}>
                <td style={{ padding: "12px", fontWeight: "500" }}>{u.name}</td>
                <td style={{ padding: "12px" }}>{u.email}</td>
                <td style={{ padding: "12px" }}>
                  <span style={{ textTransform: "capitalize" }}>{u.role}</span>
                </td>
                <td style={{ padding: "12px" }}>{u.department || "-"}</td>
                <td style={{ padding: "12px" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td style={{ padding: "12px" }}>
                  <Flex gap={2}>
                    <IconBtn
                      aria-label="Edit user"
                      icon={MdEdit}
                      tone="default"
                      onClick={() => openEditUserModal(u)}
                    />
                    <IconBtn
                      aria-label="Delete user"
                      icon={MdDelete}
                      tone="danger"
                      onClick={() => handleDelete(u._id)}
                      confirm
                    />
                  </Flex>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: "16px", textAlign: "center" }}>
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>
      
      {isOpen && (
        <Flex
          position="fixed"
          top={0}
          left={0}
          w="100vw"
          h="100vh"
          bg="blackAlpha.600"
          zIndex={9999}
          align="center"
          justify="center"
          onClick={() => setIsOpen(false)}
        >
          <Box 
            bg="white" 
            p={6} 
            rounded="xl" 
            w="650px" 
            maxW="95%"
            maxH="90vh"
            overflowY="auto"
            shadow="xl"
            border="1px solid"
            borderColor="gray.100"
            onClick={(e) => e.stopPropagation()}
          >
            <Flex justify="space-between" align="center" mb={4}>
              <Text fontSize="lg" fontWeight="bold" color="brand.navy">{editingUser ? "Edit User" : "Add New User"}</Text>
              <GhostButton size="sm" px={3} py={1} onClick={() => setIsOpen(false)}>✕</GhostButton>
            </Flex>
            
            <Flex direction="column" gap={4}>
              <Flex gap={4}>
                <Box flex="1">
                  <Text mb={1} fontWeight="500" fontSize="sm">Name <Text as="span" color="red.500">*</Text></Text>
                  <Input 
                    value={formData.name} 
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  />
                </Box>
                
                <Box flex="1">
                  <Text mb={1} fontWeight="500" fontSize="sm">Email <Text as="span" color="red.500">*</Text></Text>
                  <Input 
                    type="email"
                    value={formData.email} 
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                  />
                </Box>
              </Flex>
              
              <Flex gap={4}>
                <Box flex="1">
                  <Text mb={1} fontWeight="500" fontSize="sm">
                    Password {editingUser && <Text as="span" color="gray.500" fontSize="xs">(Leave blank to keep)</Text>} {!editingUser && <Text as="span" color="red.500">*</Text>}
                  </Text>
                  <Input 
                    type="password"
                    value={formData.password} 
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                  />
                </Box>
                
                <Box flex="1">
                  <Text mb={1} fontWeight="500" fontSize="sm">Role <Text as="span" color="red.500">*</Text></Text>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "6px",
                    }}
                    value={isCustomRole ? "custom" : formData.role}
                    onChange={(e: any) => {
                      const val = e.target.value;
                      if (val === "custom") {
                        setIsCustomRole(true);
                        setFormData({ ...formData, role: "", department: "" });
                      } else {
                        setIsCustomRole(false);
                        handleRoleChange(val);
                      }
                    }}
                  >
                    <option value="admin">Admin (full access)</option>
                    <option value="coo">COO (read only)</option>
                    <option value="dean">Dean</option>
                    <option value="principal">Principal</option>
                    <option value="hod">HOD (department scoped)</option>
                    <option value="faculty">Faculty (read only)</option>
                    <option value="custom">Other (Custom)</option>
                  </select>
                  {isCustomRole && (
                    <Box mt={2}>
                      <Input
                        placeholder="Enter custom role name (e.g. librarian)"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        size="sm"
                      />
                    </Box>
                  )}
                </Box>
              </Flex>

                {DEPARTMENT_SCOPED_ROLES.includes(formData.role) && (
                  <Box>
                    <Text mb={1} fontWeight="500" fontSize="sm">Department <Text as="span" color="red.500">*</Text></Text>
                    <select
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #e2e8f0",
                        borderRadius: "6px",
                        marginBottom: isCustomDept ? "8px" : "0"
                      }}
                      value={isCustomDept ? "other" : (formData.department || "")}
                      onChange={(e) => {
                        if (e.target.value === "other") {
                          setIsCustomDept(true);
                          setFormData({ ...formData, department: "" });
                        } else {
                          setIsCustomDept(false);
                          setFormData({ ...formData, department: e.target.value });
                        }
                      }}
                    >
                      <option value="" disabled>Select department</option>
                      {departmentOptions.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                      <option value="other">Other (type custom)</option>
                    </select>
                    {isCustomDept && (
                      <Input
                        placeholder="e.g. computer-science"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        autoFocus
                      />
                    )}
                  </Box>
                )}
              
              {/* Permissions Grid */}
              <SubtleCard mt={2}>
                <Box bg="gray.50" p={3} borderBottom="1px solid" borderColor="gray.200">
                  <Flex justify="space-between" align="center">
                    <Box>
                      <Text fontWeight="bold" fontSize="sm" color="brand.navy">Page Permissions</Text>
                      <Text fontSize="xs" color="gray.500">Fine-tune read/write access for this role.</Text>
                    </Box>
                    {!isAdminRole && (
                      <GhostButton size="xs" onClick={() => setFormData({ ...formData, permissions: rolePreset(formData.role) })}>
                        Reset Defaults
                      </GhostButton>
                    )}
                  </Flex>
                </Box>
                
                {isAdminRole ? (
                  <Callout tone="blue" icon={MdPeople}>
                    Admins have full read & write access to every page.
                  </Callout>
                ) : (
                  <Box maxH="250px" overflowY="auto">
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid #E2E8F0", background: "#F7FAFC" }}>
                          <th style={{ padding: "8px 12px", textAlign: "left" }}>Page</th>
                          <th style={{ padding: "8px 12px", textAlign: "center", width: "80px" }}>Read</th>
                          <th style={{ padding: "8px 12px", textAlign: "center", width: "80px" }}>Write</th>
                        </tr>
                      </thead>
                      <tbody>
                        {GRANTABLE_PAGES.map(pg => {
                          const c = currentMap[pg.key] || { read: false, write: false };
                          return (
                            <tr key={pg.key} style={{ borderBottom: "1px solid #E2E8F0" }}>
                              <td style={{ padding: "8px 12px" }}>
                                {pg.label}
                                {pg.scoped && <Text as="span" color="gray.400" fontSize="xs" ml={1}>(dept-scoped)</Text>}
                              </td>
                              <td style={{ padding: "8px 12px", textAlign: "center" }}>
                                <input 
                                  type="checkbox"
                                  checked={c.read} 
                                  onChange={(e) => togglePerm(pg.key, "read", e.target.checked)} 
                                  style={{ width: "18px", height: "18px", cursor: "pointer", accentColor: "#f6872a" }}
                                />
                              </td>
                              <td style={{ padding: "8px 12px", textAlign: "center" }}>
                                <input 
                                  type="checkbox"
                                  checked={c.write} 
                                  onChange={(e) => togglePerm(pg.key, "write", e.target.checked)} 
                                  style={{ width: "18px", height: "18px", cursor: "pointer", accentColor: "#f6872a" }}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </Box>
                )}
              </SubtleCard>
            </Flex>
            
            <Flex justify="flex-end" mt={6} gap={3}>
              <GhostButton onClick={() => setIsOpen(false)} disabled={isSaving}>Cancel</GhostButton>
              <PrimaryButton icon={MdSave} onClick={handleSaveUser} disabled={isSaving}>{isSaving ? "Saving..." : "Save"}</PrimaryButton>
            </Flex>
          </Box>
        </Flex>
      )}
    </Box>
  );
}
