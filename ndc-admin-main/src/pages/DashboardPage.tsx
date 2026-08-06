import { useState, useEffect } from "react";
import { Stack, Text, Box, SimpleGrid, Flex, Heading, Button, Spinner, Icon, Table } from "@chakra-ui/react";
import { MdEdit, MdDownload, MdNotifications, MdMail, MdArticle, MdHome, MdDomain } from "react-icons/md";
import { Link as RouterLink } from "react-router-dom";
import { getDashboardStats } from "../services/dashboard.service";
import type { DashboardStats as DashboardStatsType } from "../services/dashboard.service";
import { useAuth } from "../auth/AuthContext";
import { Navigate } from "react-router-dom";

// Dummy wave SVGs for the background of the metric cards
const WaveBg = ({ color }: { color: string }) => (
  <svg width="100%" height="60%" viewBox="0 0 200 100" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, opacity: 0.1 }}>
    <path d="M0,100 C50,50 150,150 200,50 L200,100 Z" fill={color} />
    <path d="M0,100 C70,20 130,120 200,80 L200,100 Z" fill={color} opacity="0.5" />
  </svg>
);

const DotsPattern = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.2 }}>
    <circle cx="2" cy="2" r="2" fill="#F6872A" />
    <circle cx="14" cy="2" r="2" fill="#F6872A" />
    <circle cx="26" cy="2" r="2" fill="#F6872A" />
    <circle cx="38" cy="2" r="2" fill="#F6872A" />
    
    <circle cx="2" cy="14" r="2" fill="#F6872A" />
    <circle cx="14" cy="14" r="2" fill="#F6872A" />
    <circle cx="26" cy="14" r="2" fill="#F6872A" />
    <circle cx="38" cy="14" r="2" fill="#F6872A" />

    <circle cx="2" cy="26" r="2" fill="#F6872A" />
    <circle cx="14" cy="26" r="2" fill="#F6872A" />
    <circle cx="26" cy="26" r="2" fill="#F6872A" />
    <circle cx="38" cy="26" r="2" fill="#F6872A" />
  </svg>
);

const MetricCard = ({ title, value, icon, colorScheme, dotColor }: any) => {
  const colors: Record<string, any> = {
    blue: { bg: "brand.navy", lightBg: "blue.50", shadow: "none" },
    orange: { bg: "brand.orange", lightBg: "orange.50", shadow: "none" },
    purple: { bg: "purple.600", lightBg: "purple.50", shadow: "none" }
  };
  const theme = colors[colorScheme];

  return (
    <Box position="relative" bg="white" rounded="2xl" p={6} shadow="sm" overflow="hidden" _hover={{ shadow: "md" }} transition="all 0.3s">
      <WaveBg color={`var(--chakra-colors-${colorScheme}-500)`} />
      
      <Box position="absolute" top={4} right={4} w={2} h={2} rounded="full" bg={dotColor} />
      
      <Flex align="center" gap={6} position="relative" zIndex={1}>
        {/* Squircle Icon */}
        <Flex align="center" justify="center" w={16} h={16} bg={theme.lightBg} color={theme.bg} borderRadius="20px">
          <Icon as={icon} boxSize={8} />
        </Flex>
        
        <Box>
          <Text fontSize="xs" fontWeight="bold" color="gray.800" textTransform="uppercase" letterSpacing="wide" mb={1}>
            {title}
          </Text>
          <Heading size="xl" color="gray.900" display="inline-block" position="relative">
            {value}
            <Box position="absolute" bottom="-4px" left={0} w="100%" h="3px" bg={theme.bg} rounded="full" />
          </Heading>
        </Box>
      </Flex>
    </Box>
  );
};

const formatResourceName = (resource: string) => {
  if (!resource) return "Unknown";
  let name = resource.replace("/api/", "");
  // Replace hyphens with spaces
  name = name.replace(/-/g, " ");
  // Split by slashes, capitalize each word, then join with ' - '
  return name.split("/").map(part => 
    part.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
  ).join(" - ");
};

const ActivityTable = ({ title, logs }: { title: string, logs: any[] }) => {
  const handleExport = () => {
    if (!logs || logs.length === 0) return;
    const headers = ["Timestamp", "User", "Action", "Resource"];
    const csvRows = [headers.join(",")];
    logs.forEach(log => {
      const timestamp = new Date(log.createdAt).toLocaleString("en-US", {
        month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false
      }).replace(",", "");
      const user = `"${log.user || "Unknown User"}"`;
      const action = `"${log.action || "API"}"`;
      const resource = `"${formatResourceName(log.resource)}"`;
      csvRows.push([timestamp, user, action, resource].join(","));
    });
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${title.replace(/\s+/g, "_")}_Logs.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box mb={8}>
      <Flex align="center" justify="space-between" mb={4}>
        <Flex align="center" gap={3}>
          <Box w="3px" h="24px" bg="orange.400" rounded="full" />
          <Heading size="md" color="gray.800">{title}</Heading>
        </Flex>
        <Button size="sm" bg="orange.500" color="white" _hover={{ bg: "orange.600" }} onClick={handleExport}>
          <MdDownload />
          Export CSV
        </Button>
      </Flex>
      
      <Box bg="white" rounded="xl" shadow="sm" overflow="hidden" border="1px solid" borderColor="gray.100" p={5}>
        <Box overflowX="auto">
          <Table.Root variant="outline" size="sm">
            <Table.Header bg="gray.50">
              <Table.Row>
                <Table.ColumnHeader py={4} color="gray.800" fontWeight="bold">Timestamp</Table.ColumnHeader>
                <Table.ColumnHeader py={4} color="gray.800" fontWeight="bold">User</Table.ColumnHeader>
                <Table.ColumnHeader py={4} color="gray.800" fontWeight="bold">Action</Table.ColumnHeader>
                <Table.ColumnHeader py={4} color="gray.800" fontWeight="bold">Resource</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {logs.length > 0 ? logs.map((log) => {
                return (
                  <Table.Row key={log._id} _hover={{ bg: "gray.50" }}>
                    <Table.Cell py={4} color="gray.600" fontSize="sm">
                      {new Date(log.createdAt).toLocaleString("en-US", {
                        month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false
                      }).replace(",", "")}
                    </Table.Cell>
                    <Table.Cell py={4} color="gray.600" fontSize="sm">{log.user || "Unknown User"}</Table.Cell>
                    <Table.Cell py={4} color="gray.600" fontSize="sm" fontWeight="medium">{log.action || "API"}</Table.Cell>
                    <Table.Cell py={4} color="gray.600" fontSize="sm">{formatResourceName(log.resource)}</Table.Cell>
                  </Table.Row>
                );
              }) : (
                <Table.Row>
                  <Table.Cell colSpan={4} textAlign="center" py={8} color="gray.500">
                    No activity found.
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table.Root>
        </Box>
      </Box>
    </Box>
  );
};

export function DashboardPage() {
  const { user } = useAuth();
  
  // Quick redirect if the user does not have dashboard permission
  const hasDashboardAccess = user?.role === "admin" || user?.permissions?.find(p => p.page === "dashboard")?.read;
  
  const [stats, setStats] = useState<DashboardStatsType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error("Failed to load dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <Flex justify="center" align="center" minH="100vh" bg="#f4f7fa">
        <Spinner size="xl" color="orange.400" />
      </Flex>
    );
  }

  if (!hasDashboardAccess) {
    // If they have department access, redirect them there. Otherwise to profile.
    const hasDeptAccess = user?.permissions?.find(p => p.page === "departments")?.read;
    return <Navigate to={hasDeptAccess ? "/departments-page" : "/profile"} replace />;
  }

  return (
    <Box bg="#f4f7fa" minH="100vh" p={8} fontFamily="system-ui, sans-serif">
      <Stack gap={8} maxW="1200px" mx="auto">
        
        {/* Welcome Banner */}
        <Flex 
          bg="brand.navy"
          rounded="2xl" 
          p={{ base: 6, md: 8 }} 
          borderLeft="6px solid" 
          borderLeftColor="orange.500"
          align="center"
          gap={6}
          shadow="md"
        >
          <Flex align="center" justify="center" w={{ base: 16, md: 20 }} h={{ base: 16, md: 20 }} bg="whiteAlpha.200" rounded="2xl">
            <Icon as={MdDomain} boxSize={{ base: 8, md: 10 }} color="white" />
          </Flex>
          <Box>
            <Flex align="center" gap={2} mb={2}>
              <Box w={2} h={2} bg="orange.500" rounded="full" />
              <Text fontSize="xs" fontWeight="bold" color="orange.500" textTransform="uppercase" letterSpacing="widest">
                NDC ADMIN
              </Text>
            </Flex>
            <Heading color="white" size="2xl" mb={3} fontWeight="800">
              Welcome
            </Heading>
            <Flex align="center" borderLeft="3px solid" borderLeftColor="orange.500" pl={3}>
              <Text color="whiteAlpha.700" fontSize={{ base: "sm", md: "md" }}>
                Use the left navigation to edit any page on the public NDC site.
              </Text>
            </Flex>
          </Box>
        </Flex>

        {/* Top Metric Cards */}
        <SimpleGrid columns={{ base: 1, md: 3 }} gap={6}>
          <MetricCard 
            title="CONTACT US INBOX" 
            value={stats?.contactUsCount || 0} 
            icon={MdMail} 
            colorScheme="blue" 
            dotColor="blue.300" 
          />
          <MetricCard 
            title="NOTIFICATIONS" 
            value={stats?.notificationsCount || 0} 
            icon={MdNotifications} 
            colorScheme="orange" 
            dotColor="orange.300" 
          />
          <MetricCard 
            title="TOTAL BLOGS" 
            value={stats?.blogsCount || 0} 
            icon={MdArticle} 
            colorScheme="purple" 
            dotColor="purple.300" 
          />
        </SimpleGrid>



        {/* Quick Access Links */}
        <Box bg="white" rounded="2xl" p={6} shadow="sm" position="relative" overflow="hidden">
          <Box position="absolute" top={6} right={6}>
            <DotsPattern />
          </Box>
          <Heading size="md" color="gray.800" mb={6}>Quick Access Links</Heading>
          
          <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap={4} position="relative" zIndex={1}>
            {[
              { label: "Edit Home Page", icon: MdHome, link: "/home-page" },
              { label: "Manage Departments", icon: MdDomain, link: "/departments-page" },
              { label: "View Inboxes", icon: MdMail, link: "/submissions/contact-us-forms" },
              { label: "Manage Blogs", icon: MdArticle, link: "/blogs" },
            ].map((item, i) => (
              <Flex asChild key={i} align="center" gap={3} p={4} rounded="xl" border="1px solid" borderColor="gray.100" _hover={{ bg: "gray.50", shadow: "sm" }}>
                <RouterLink to={item.link}>
                  <Flex align="center" justify="center" w={12} h={12} bg="orange.50" color="orange.500" rounded="xl">
                    <Icon as={item.icon} boxSize={6} />
                  </Flex>
                  <Text fontWeight="bold" color="gray.800" fontSize="sm">{item.label}</Text>
                </RouterLink>
              </Flex>
            ))}
          </SimpleGrid>
        </Box>

        {/* Activity Logs */}
        <Box>
          <ActivityTable title="Departments Activity" logs={stats?.departmentLogs || []} />
          <ActivityTable title="Other Pages Activity" logs={stats?.otherLogs || []} />
        </Box>

      </Stack>
      
      {/* Recent Notifications Box */}
      <Box bg="white" rounded="2xl" p={6} shadow="sm" borderLeft="4px solid" borderLeftColor="orange.400">
        <Flex align="center" justify="space-between" mb={6}>
          <Heading size="md" color="gray.800">Recent Notifications</Heading>
          <Button asChild size="sm" bg="orange.500" color="white" _hover={{ bg: "orange.600" }}>
            <RouterLink to="/home-page">
              <MdEdit />
              Edit Notifications
            </RouterLink>
          </Button>
        </Flex>

        <Stack gap={4}>
          {stats?.recentNotifications && stats.recentNotifications.length > 0 ? (
            stats.recentNotifications.slice(0, 5).map((notif: any, i: number) => (
              <Flex key={i} align="center" justify="space-between" p={4} rounded="xl" border="1px solid" borderColor="gray.100">
                <Flex align="center" gap={4}>
                  <Flex align="center" justify="center" w={10} h={10} bg="orange.50" color="orange.500" rounded="full">
                    <Icon as={MdNotifications} boxSize={5} />
                  </Flex>
                  <Box>
                    <Text fontWeight="bold" color="gray.800" fontSize="sm">{notif.title || notif.text}</Text>
                    <Text fontSize="xs" color="gray.500" mt={0.5}>{notif.date || "No date set"}</Text>
                  </Box>
                </Flex>
                {(notif.link || notif.pdf) && (
                  <Button size="xs" variant="outline" colorScheme="gray">View</Button>
                )}
              </Flex>
            ))
          ) : (
            <Text color="gray.500" fontSize="sm" textAlign="center" py={4}>No recent notifications found.</Text>
          )}
        </Stack>
      </Box>

    </Box>
  );
}
