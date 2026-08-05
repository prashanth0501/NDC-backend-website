import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Box, Flex, Heading, IconButton, Menu, Portal, Text, Input, List } from "@chakra-ui/react";
import { MdMenu as MenuIcon, MdPerson as PersonIcon, MdLogout as LogoutIcon, MdFullscreen, MdFullscreenExit, MdSearch } from "react-icons/md";
import Swal from "sweetalert2";
import { useAuth } from "../../auth/AuthContext";
import { useLayout, HEADER_HEIGHT, SIDEBAR_WIDTH } from "./LayoutContext";
import ndcLogo from "../../assets/NDC-Logo.png";
import { NAV_GROUPS } from "./SidebarContent";
import type { NavItem } from "./SidebarContent";
import { ADMIN_PAGES } from "../../config/adminPages";

function useFilteredNavItems(user: any) {
  const items: NavItem[] = [];
  NAV_GROUPS.forEach(group => {
    group.items.forEach(item => {
      if (user?.role === "admin") { items.push(item); return; }
      if (item.adminOnly) return;
      let matchedPage = ADMIN_PAGES.find(p => p.path === item.to || item.to.startsWith(p.path + "/") || p.label === item.label);
      if (item.label === "Departments (overview)") {
        const isScoped = user?.role === "hod" || user?.role === "faculty";
        if (isScoped) return;
      } else if (item.label === "Department Details Editor") {
        matchedPage = ADMIN_PAGES.find(p => p.key === "departments");
      } else if (item.label === "Activity Cells (16)") {
        matchedPage = ADMIN_PAGES.find(p => p.key === "activities");
      } else if (item.label === "Blog Banner") {
        matchedPage = ADMIN_PAGES.find(p => p.key === "blogs");
      } else if (["Research", "Research Forum", "Students", "Contact Us Page", "Certificate Courses", "Apply Now Page", "Apply Now Submissions", "Contact Us Submissions", "Feedback Submissions"].includes(item.label)) {
        return;
      }
      if (matchedPage) {
        const perm = user?.permissions?.find((p: any) => p.page === matchedPage?.key);
        if (perm?.read) items.push(item);
      }
    });
  });
  
  // Everyone has access to their profile
  items.push({ label: "Profile", to: "/profile", icon: PersonIcon });
  
  return items;
}

// Mirrors NCET admin's Header.js: brand box + burger toggle + heading +
// profile dropdown. #page-topbar: white bg, fixed, box-shadow "topbar" token
// (_topbar.scss's exact value) — topbarTheme default is "light" in NCET.
export function Header() {
  const { user, logout } = useAuth();
  const { toggle } = useLayout();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const allowedNavItems = useFilteredNavItems(user);
  const filteredSuggestions = allowedNavItems.filter(item => 
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error("Error attempting to enable full-screen mode:", err.message);
      });
    } else {
      document.exitFullscreen().catch(console.error);
    }
  };

  function handleLogout() {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your admin session.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#f6872a",
      cancelButtonColor: "#0e2455",
      confirmButtonText: "Yes, log out!",
    }).then((result) => {
      if (result.isConfirmed) logout();
    });
  }

  return (
    <Flex
      as="header"
      position="fixed"
      top={0}
      left={0}
      right={0}
      h={HEADER_HEIGHT}
      bg="white"
      boxShadow="topbar"
      zIndex={1002}
      align="center"
      justify="space-between"
      pr={4}
    >
      <Flex align="center" h="100%">
        <Flex w={{ base: "auto", md: SIDEBAR_WIDTH }} px={4} align="center" justify="center">
          <Link to="/" style={{ textDecoration: "none" }}>
            <Flex
              w="auto"
              h="50px"
              align="center"
              justify="center"
            >
              <img src={ndcLogo} alt="NDC Logo" style={{ maxHeight: "50px", maxWidth: "180px", objectFit: "contain" }} />
            </Flex>
          </Link>
        </Flex>
        <IconButton aria-label="Toggle sidebar" variant="ghost" onClick={toggle} color="brand.navy">
          <MenuIcon size={22} />
        </IconButton>
        <Box display={{ base: "none", sm: "block" }} ml={2}>
          <Heading as="h4" size="md" fontWeight={600} color="brand.navy" letterSpacing="0.3px">
            NDC Administration Panel
          </Heading>
        </Box>
      </Flex>

      <Flex align="center" gap={4}>
        <Box ref={searchRef} position="relative" w={{ base: "130px", sm: "200px", md: "350px", lg: "400px" }}>
        <Flex align="center" bg="gray.100" borderRadius="md" px={3} py={1.5}>
          <MdSearch size={20} color="gray.500" />
          <Input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Search pages..."
            border="none"
            outline="none"
            _focus={{ outline: "none", boxShadow: "none" }}
            ml={2}
            size="sm"
          />
        </Flex>
        {showSuggestions && searchQuery && (
          <Box
            position="absolute"
            top="100%"
            left={0}
            right={0}
            mt={2}
            bg="white"
            boxShadow="md"
            borderRadius="md"
            border="1px solid"
            borderColor="gray.200"
            zIndex={1000}
            maxH="300px"
            overflowY="auto"
          >
            {filteredSuggestions.length > 0 ? (
              <List.Root>
                {filteredSuggestions.map((item, index) => (
                  <List.Item
                    key={index}
                    px={4}
                    py={2}
                    cursor="pointer"
                    _hover={{ bg: "gray.50" }}
                    onClick={() => {
                      navigate(item.to);
                      setSearchQuery("");
                      setShowSuggestions(false);
                    }}
                    listStyleType="none"
                  >
                    <Flex align="center" gap={2}>
                      <item.icon size={16} />
                      <Text fontSize="sm">{item.label}</Text>
                    </Flex>
                  </List.Item>
                ))}
              </List.Root>
            ) : (
              <Box px={4} py={3}>
                <Text fontSize="sm" color="gray.500">No pages found</Text>
              </Box>
            )}
          </Box>
        )}
      </Box>

      <IconButton
          aria-label="Toggle fullscreen"
          variant="ghost"
          onClick={toggleFullscreen}
          color="brand.navy"
          size="sm"
          display={{ base: "none", md: "inline-flex" }}
        >
          {isFullscreen ? <MdFullscreenExit size={24} /> : <MdFullscreen size={24} />}
        </IconButton>

        <Menu.Root positioning={{ placement: "bottom-end" }}>
        <Menu.Trigger asChild>
          <Flex
            as="button"
            align="center"
            gap={2}
            px={3}
            py={2}
            borderRadius="sm"
            _hover={{ bg: "gray.100" }}
            cursor="pointer"
          >
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name || "Admin"}
                style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              <Flex
                w="32px"
                h="32px"
                borderRadius="full"
                bg="brand.orange"
                color="white"
                align="center"
                justify="center"
                fontWeight={700}
                fontSize="14px"
              >
                {(user?.name || "A")[0].toUpperCase()}
              </Flex>
            )}
            <Text fontWeight={500}>{user?.name}</Text>
          </Flex>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              <Menu.Item value="profile" asChild>
                <Link to="/profile">
                  <PersonIcon size={16} style={{ marginRight: 8 }} />
                  Profile
                </Link>
              </Menu.Item>
              <Menu.Separator />
              <Menu.Item value="logout" color="red.500" onClick={handleLogout}>
                <LogoutIcon size={16} style={{ marginRight: 8 }} />
                Log out
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
      </Flex>
    </Flex>
  );
}
