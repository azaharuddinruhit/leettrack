import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Container, 
  Heading, 
  Text, 
  Stack, 
  HStack, 
  SimpleGrid, 
  Input, 
  Button, 
  Table, 
  Badge, 
  IconButton,
  Icon,
  createListCollection,
  Flex,
  VStack,
} from "@chakra-ui/react";
import { 
  Trash2, 
  ExternalLink, 
  Plus, 
  Code2, 
  ListTodo, 
  BookOpen, 
  Filter,
  Search,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  Zap,
  Flame,
  Trophy,
  Terminal,
  Loader,
} from 'lucide-react';
import { ColorModeButton, useColorModeValue } from "./components/ui/color-mode";
import { 
  DialogBody, 
  DialogActionTrigger, 
  DialogContent, 
  DialogFooter, 
  DialogHeader, 
  DialogRoot, 
  DialogTitle 
} from "./components/ui/dialog";
import {
  SelectContent,
  SelectItem,
  SelectRoot,
  SelectTrigger,
  SelectValueText,
} from "./components/ui/select";
import { InputGroup } from "./components/ui/input-group";
import { 
  PaginationItems, 
  PaginationNextTrigger, 
  PaginationPrevTrigger, 
  PaginationRoot 
} from "./components/ui/pagination";

type Difficulty = 'Easy' | 'Medium' | 'Hard';

interface Problem {
  id: string;
  title: string;
  link: string;
  difficulty: Difficulty;
  category: string;
  dateAdded: number;
}

const CATEGORIES = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math', 'Sorting', 'Greedy', 'Depth-First Search', 'Breadth-First Search', 'Tree', 'Binary Search', 'Matrix', 'Two Pointers', 'Bit Manipulation', 'Stack', 'Design', 'Graph', 'Linked List', 'Heap (Priority Queue)', 'Backtracking'
];

const DIFFICULTY_ORDER: Record<Difficulty, number> = {
  'Easy': 1,
  'Medium': 2,
  'Hard': 3,
};

type SortField = 'title' | 'difficulty' | 'category' | 'dateAdded';
type SortDirection = 'asc' | 'desc';

const difficulties = createListCollection({
  items: [
    { label: "Easy", value: "Easy" },
    { label: "Medium", value: "Medium" },
    { label: "Hard", value: "Hard" },
  ],
});

const categories = createListCollection({
  items: CATEGORIES.map((cat) => ({ label: cat, value: cat })),
});

const filterDifficulties = createListCollection({
  items: [
    { label: "All Difficulties", value: "All" },
    { label: "Easy", value: "Easy" },
    { label: "Medium", value: "Medium" },
    { label: "Hard", value: "Hard" },
  ],
});

const filterCategories = createListCollection({
  items: [
    { label: "All Categories", value: "All" },
    ...CATEGORIES.map((cat) => ({ label: cat, value: cat })),
  ],
});

// ─── Stat Card ─────────────────────────────────────────────────
function StatCard({ label, value, color, icon: IconComp }: { label: string; value: number; color: string; icon: any }) {
  const colorRoot = color.split('.')[0];
  const softBg = useColorModeValue(`${colorRoot}.50`, `${colorRoot}.900/20`);
  const softText = useColorModeValue(`${colorRoot}.600`, `${colorRoot}.200`);
  
  return (
    <Box
      bg={useColorModeValue("white", "whiteAlpha.100")}
      backdropFilter="blur(16px)"
      p={4}
      borderRadius="2xl"
      borderWidth="1px"
      borderColor={useColorModeValue("gray.200", "whiteAlpha.200")}
      boxShadow="subtle"
      transition="all 0.4s cubic-bezier(.4, 0, .2, 1)"
      _hover={{ 
        transform: "translateY(-4px)", 
        shadow: "xl",
        bg: softBg,
        borderColor: useColorModeValue(`${colorRoot}.100`, `${colorRoot}.800/50`)
      }}
      position="relative"
      overflow="hidden"
    >
      <HStack justify="space-between" mb={3} position="relative" zIndex={1}>
        <Flex
          align="center"
          justify="center"
          w={8}
          h={8}
          borderRadius="xl"
          bg={softBg}
          color={softText}
        >
          <Icon boxSize={4}>
            <IconComp />
          </Icon>
        </Flex>
        <Text 
          fontSize="10px" 
          fontWeight="700" 
          color={useColorModeValue("gray.400", "gray.500")} 
          textTransform="uppercase" 
          letterSpacing="widest"
        >
          {label}
        </Text>
      </HStack>
      
      <VStack align="start" gap={0} position="relative" zIndex={1}>
        <Text fontSize="2xl" fontWeight="800" lineHeight="1" color={useColorModeValue("gray.800", "whiteAlpha.900")} letterSpacing="-0.01em">
          {value}
        </Text>
        <Text fontSize="9px" fontWeight="500" color={useColorModeValue("gray.400", "gray.500")} mt={1} opacity={0.8}>
          problems solved
        </Text>
      </VStack>
    </Box>
  );
}

// ─── Main App ──────────────────────────────────────────────────
export default function App() {
  const [problems, setProblems] = useState<Problem[]>(() => {
    const saved = localStorage.getItem('leetcode-tracker-problems');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing problems from localStorage', e);
        return [];
      }
    }
    return [];
  });

  const [questionNum, setQuestionNum] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | 'All'>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [problemToDelete, setProblemToDelete] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('dateAdded');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    localStorage.setItem('leetcode-tracker-problems', JSON.stringify(problems));
  }, [problems]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterDifficulty, filterCategory, searchTerm]);

  const resetFilters = () => {
    setFilterDifficulty('All');
    setFilterCategory('All');
    setSearchTerm('');
    setCurrentPage(1);
  };

  const fetchProblem = async (num: string) => {
    const query = `
      query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
        problemsetQuestionList: questionList(
          categorySlug: $categorySlug
          limit: $limit
          skip: $skip
          filters: $filters
        ) {
          questions: data {
            questionFrontendId
            title
            titleSlug
            difficulty
            topicTags { name }
          }
        }
      }
    `;

    const res = await fetch('/leetcode-api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        variables: {
          categorySlug: '',
          limit: 50,
          skip: 0,
          filters: { searchKeywords: num },
        },
      }),
    });

    if (!res.ok) throw new Error('Failed to fetch from LeetCode');
    const data = await res.json();
    const questions = data?.data?.problemsetQuestionList?.questions;
    if (!questions || questions.length === 0) throw new Error(`Problem #${num} not found`);

    // Find exact match by frontend ID
    const match = questions.find((q: any) => q.questionFrontendId === num);
    if (!match) throw new Error(`Problem #${num} not found`);

    const topTag = match.topicTags?.[0]?.name || 'Array';
    const mappedCategory = CATEGORIES.includes(topTag) ? topTag : 'Array';

    return {
      title: `${match.questionFrontendId}. ${match.title}`,
      link: `https://leetcode.com/problems/${match.titleSlug}/`,
      difficulty: match.difficulty as Difficulty,
      category: mappedCategory,
    };
  };

  const handleFetch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const num = questionNum.trim();
    if (!num) return;

    // Check for duplicate
    if (problems.some(p => p.title.startsWith(`${num}. `) || p.title.startsWith(`${num}.`))) {
      setFetchError(`Problem #${num} is already tracked.`);
      return;
    }

    setIsLoading(true);
    setFetchError('');

    try {
      const fetched = await fetchProblem(num);
      const newProblem: Problem = {
        id: crypto.randomUUID(),
        ...fetched,
        dateAdded: Date.now(),
      };
      setProblems([newProblem, ...problems]);
      setQuestionNum('');
    } catch (err: any) {
      setFetchError(err.message || 'Failed to fetch problem');
    } finally {
      setIsLoading(false);
    }
  };

  const confirmDelete = () => {
    if (problemToDelete) {
      setProblems(problems.filter(p => p.id !== problemToDelete));
      setProblemToDelete(null);
    }
  };

  const filteredProblems = problems.filter(p => {
    const matchDifficulty = filterDifficulty === 'All' || p.difficulty === filterDifficulty;
    const matchCategory = filterCategory === 'All' || p.category === filterCategory;
    const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchDifficulty && matchCategory && matchSearch;
  });

  const sortedProblems = [...filteredProblems].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'title') cmp = a.title.localeCompare(b.title);
    else if (sortField === 'difficulty') cmp = DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty];
    else if (sortField === 'category') cmp = a.category.localeCompare(b.category);
    else if (sortField === 'dateAdded') cmp = a.dateAdded - b.dateAdded;
    return sortDirection === 'asc' ? cmp : -cmp;
  });

  const totalPages = Math.ceil(sortedProblems.length / ITEMS_PER_PAGE);
  const paginatedProblems = sortedProblems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const getDifficultyColor = (d: Difficulty) => d === 'Easy' ? 'teal' : d === 'Medium' ? 'orange' : 'pink';

  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      'Array': 'blue', 'String': 'cyan', 'Hash Table': 'orange', 'Dynamic Programming': 'purple',
      'Math': 'pink', 'Sorting': 'yellow', 'Greedy': 'teal', 'Depth-First Search': 'blue',
      'Breadth-First Search': 'blue', 'Tree': 'teal', 'Binary Search': 'cyan', 'Matrix': 'purple',
      'Two Pointers': 'cyan', 'Bit Manipulation': 'gray', 'Stack': 'pink', 'Design': 'orange',
      'Graph': 'purple', 'Linked List': 'teal', 'Heap (Priority Queue)': 'orange', 'Backtracking': 'pink',
    };
    return colors[cat] || 'gray';
  };

  const totalSolved = problems.length;
  const easyCount = problems.filter(p => p.difficulty === 'Easy').length;
  const mediumCount = problems.filter(p => p.difficulty === 'Medium').length;
  const hardCount = problems.filter(p => p.difficulty === 'Hard').length;

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDirection('asc'); }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown size={13} opacity={0.25} />;
    return sortDirection === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />;
  };

  // ─── Theme tokens ────────────────────────────────────────────
  const pageBg = useColorModeValue("#f4f7fa", "#0c0d12");
  const glassBg = useColorModeValue("white", "#1c1e26");
  const glassBorder = useColorModeValue("gray.200", "whiteAlpha.200");
  const subtleText = useColorModeValue("gray.500", "gray.400");
  const headingColor = useColorModeValue("gray.900", "whiteAlpha.900");
  const tableHeaderBg = useColorModeValue("gray.50", "whiteAlpha.100");
  const tableRowHover = useColorModeValue("gray.50/60", "whiteAlpha.50");
  const linkColor = useColorModeValue("blue.600", "blue.400");

  return (
    <Box minH="100vh" w="full" bg={pageBg} position="relative" overflow="hidden">
      {/* ─── Glow Blobs ──────────────────────────────────── */}
      <Box
        position="fixed" top="-15%" left="-10%"
        w={{ base: "350px", md: "700px" }} h={{ base: "350px", md: "700px" }}
        bg="blue.200" borderRadius="full"
        opacity={useColorModeValue(0.1, 0.05)}
        filter="blur(140px)" zIndex={0}
      />
      <Box
        position="fixed" top="40%" right="-15%"
        w={{ base: "300px", md: "600px" }} h={{ base: "300px", md: "600px" }}
        bg="orange.100" borderRadius="full"
        opacity={useColorModeValue(0.15, 0.05)}
        filter="blur(140px)" zIndex={0}
      />
      <Box
        position="fixed" bottom="-10%" left="30%"
        w={{ base: "250px", md: "500px" }} h={{ base: "250px", md: "500px" }}
        bg="purple.100" borderRadius="full"
        opacity={useColorModeValue(0.1, 0.04)}
        filter="blur(120px)" zIndex={0}
      />
      {/* ─── Top bar ───────────────────────────────────────── */}
      <Box
        borderBottomWidth="1px"
        borderColor={glassBorder}
        bg={useColorModeValue("white/80", "#0a0b10cc")}
        backdropFilter="blur(20px)"
        position="sticky"
        top={0}
        zIndex={10}
      >
        <Container maxW="7xl" px={{ base: 4, md: 8 }}>
          <HStack justify="space-between" h={{ base: "56px", md: "64px" }}>
            <HStack spaceX={2.5}>
              <Flex
                align="center"
                justify="center"
                w={8}
                h={8}
                borderRadius="lg"
                bg={useColorModeValue("orange.50", "orange.900/20")}
                borderWidth="1px"
                borderColor={useColorModeValue("orange.100", "orange.800/20")}
              >
                <Icon boxSize={4} color={useColorModeValue("orange.400", "orange.300")}>
                  <Terminal />
                </Icon>
              </Flex>
              <Heading size={{ base: "md", md: "lg" }} fontWeight="800" color={headingColor} letterSpacing="-0.02em">
                LeetTrack
              </Heading>

            </HStack>

            <HStack spaceX={2}>
              <Text fontSize="sm" color={subtleText} fontWeight="500" display={{ base: "none", md: "block" }}>
                {totalSolved} solved
              </Text>
              <ColorModeButton />
            </HStack>
          </HStack>
        </Container>
      </Box>

      {/* ─── Main Content ──────────────────────────────────── */}
      <Container maxW="7xl" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
        <Stack spaceY={{ base: 6, md: 8 }}>

          {/* ─── Stats ───────────────────────────────────── */}
          <SimpleGrid columns={{ base: 2, md: 4 }} gap={{ base: 3, md: 4 }}>
            <StatCard label="Total" value={totalSolved} color="blue.300" icon={Trophy} />
            <StatCard label="Easy" value={easyCount} color="teal.300" icon={Zap} />
            <StatCard label="Medium" value={mediumCount} color="orange.300" icon={Flame} />
            <StatCard label="Hard" value={hardCount} color="pink.300" icon={Code2} />
          </SimpleGrid>

          {/* ─── Add by Question Number ──────────────────── */}
          <Box
            bg={glassBg}
            backdropFilter="blur(12px)"
            borderWidth="1px"
            borderColor={glassBorder}
            borderRadius="xl"
            px={{ base: 3, md: 5 }}
            py={{ base: 3, md: 4 }}
          >
            <form onSubmit={handleFetch}>
              <Flex 
                direction={{ base: "column", sm: "row" }} 
                gap={3} 
                align={{ sm: "center" }}
              >
                <HStack spaceX={2} flexShrink={0}>
                  <Icon boxSize={4} color={useColorModeValue("orange.400", "orange.300")}>
                    <Plus />
                  </Icon>
                  <Text fontSize="sm" fontWeight="600" color={headingColor} whiteSpace="nowrap">Add Problem</Text>
                </HStack>

                <Box flex="1" minW="0" maxW={{ sm: "200px" }}>
                  <Input 
                    value={questionNum}
                    onChange={e => { setQuestionNum(e.target.value); setFetchError(''); }}
                    placeholder="Question # (e.g. 1)"
                    size="sm"
                    type="number"
                    min="1"
                  />
                </Box>

                <Button 
                  type="submit"
                  colorPalette="gray"
                  variant="subtle"
                  size="sm"
                  flexShrink={0}
                  fontWeight="600"
                  loading={isLoading}
                  disabled={isLoading || !questionNum.trim()}
                >
                  {isLoading ? <><Loader size={14} /> Fetching...</> : <><Plus size={14} /> Add</>}
                </Button>

                {fetchError && (
                  <Text fontSize="xs" color="red.500" fontWeight="500">{fetchError}</Text>
                )}
              </Flex>
            </form>
          </Box>

          {/* ─── Problems Table ───────────────────────────── */}
          <Box
            bg={glassBg}
            backdropFilter="blur(12px)"
            borderWidth="1px"
            borderColor={glassBorder}
            borderRadius="xl"
            overflow="hidden"
          >
            {/* Toolbar */}
            <Box px={{ base: 4, md: 6 }} py={4} borderBottomWidth="1px" borderColor={glassBorder}>
              <Stack direction={{ base: "column", md: "row" }} gap={3} align={{ md: "center" }} justify="space-between">
                <HStack spaceX={2}>
                  <Icon boxSize={5} color={useColorModeValue("blue.600", "blue.400")}>
                    <ListTodo />
                  </Icon>
                  <Heading size="sm" fontWeight="700" color={headingColor}>Problems</Heading>
                  <Badge colorPalette="gray" variant="subtle" size="sm" rounded="md" fontWeight="600">{sortedProblems.length}</Badge>
                </HStack>
                
                <Stack direction={{ base: "column", sm: "row" }} gap={2} width={{ base: "full", md: "auto" }}>
                  <InputGroup startElement={<Search size={14} />} width={{ base: "full", sm: "220px" }}>
                    <Input 
                      placeholder="Search..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      size="sm"
                    />
                  </InputGroup>

                  <HStack gap={2}>
                    <SelectRoot 
                      size="sm" 
                      width="140px"
                      collection={filterDifficulties}
                      value={[filterDifficulty]}
                      onValueChange={(e) => setFilterDifficulty(e.value[0] as Difficulty | 'All')}
                    >
                      <SelectTrigger>
                        <SelectValueText placeholder="Difficulty" />
                      </SelectTrigger>
                      <SelectContent portalRef={undefined} portalled={false}>
                        {filterDifficulties.items.map((item) => (
                          <SelectItem item={item} key={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </SelectRoot>
                    
                    <SelectRoot 
                      size="sm" 
                      width="160px"
                      collection={filterCategories}
                      value={[filterCategory]}
                      onValueChange={(e) => setFilterCategory(e.value[0])}
                    >
                      <SelectTrigger>
                        <SelectValueText placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent portalRef={undefined} portalled={false}>
                        {filterCategories.items.map((item) => (
                          <SelectItem item={item} key={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </SelectRoot>

                    <IconButton 
                      variant="ghost" 
                      size="sm" 
                      onClick={resetFilters}
                      aria-label="Reset filters"
                    >
                      <RotateCcw size={14} />
                    </IconButton>
                  </HStack>
                </Stack>
              </Stack>
            </Box>

            {/* Table */}
            <Box overflowX="auto">
              <Table.Root size="sm" variant="line" interactive>
                <Table.Header>
                  <Table.Row bg={tableHeaderBg}>
                    {([
                      { field: 'title' as SortField, label: 'Problem' },
                      { field: 'difficulty' as SortField, label: 'Difficulty' },
                      { field: 'category' as SortField, label: 'Category' },
                      { field: 'dateAdded' as SortField, label: 'Added' },
                    ]).map(col => (
                      <Table.ColumnHeader 
                        key={col.field}
                        px={{ base: 3, md: 5 }} 
                        py={3}
                        cursor="pointer"
                        onClick={() => handleSort(col.field)}
                        _hover={{ color: headingColor }}
                        fontSize="xs"
                        fontWeight="600"
                        textTransform="uppercase"
                        letterSpacing="wider"
                        color={subtleText}
                      >
                        <HStack spaceX={1.5}>
                          <Text>{col.label}</Text>
                          {getSortIcon(col.field)}
                        </HStack>
                      </Table.ColumnHeader>
                    ))}
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {problems.length === 0 ? (
                    <Table.Row>
                      <Table.Cell colSpan={4} px={6} py={16} textAlign="center">
                        <Stack align="center" spaceY={3}>
                          <Icon boxSize={10} color="gray.300">
                            <BookOpen />
                          </Icon>
                          <Stack spaceY={1} align="center">
                            <Text fontWeight="600" color={headingColor}>No problems yet</Text>
                            <Text fontSize="sm" color={subtleText}>Add your first solved problem above to get started.</Text>
                          </Stack>
                        </Stack>
                      </Table.Cell>
                    </Table.Row>
                  ) : filteredProblems.length === 0 ? (
                    <Table.Row>
                      <Table.Cell colSpan={4} px={6} py={16} textAlign="center">
                        <Stack align="center" spaceY={3}>
                          <Icon boxSize={10} color="gray.300">
                            <Filter />
                          </Icon>
                          <Stack spaceY={1} align="center">
                            <Text fontWeight="600" color={headingColor}>No matches</Text>
                            <Text fontSize="sm" color={subtleText}>Try adjusting your search or filters.</Text>
                          </Stack>
                        </Stack>
                      </Table.Cell>
                    </Table.Row>
                  ) : (
                    paginatedProblems.map(problem => (
                      <Table.Row key={problem.id} _hover={{ bg: tableRowHover }} className="group">
                        <Table.Cell px={{ base: 3, md: 5 }} py={3}>
                          {problem.link ? (
                            <HStack spaceX={1.5}>
                              <Box 
                                as="a" 
                                // @ts-ignore
                                href={problem.link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                fontWeight="500"
                                fontSize="sm"
                                color={linkColor}
                                _hover={{ textDecoration: "underline" }}
                                maxW={{ base: "160px", sm: "260px", md: "340px" }}
                                style={{ 
                                  display: 'block',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                {problem.title}
                              </Box>
                              <Icon boxSize={3} color={subtleText} opacity={0.4}>
                                <ExternalLink />
                              </Icon>
                            </HStack>
                          ) : (
                             <Text 
                               fontWeight="500" 
                               fontSize="sm"
                               color={headingColor}
                               maxW={{ base: "160px", sm: "260px", md: "340px" }} 
                               overflow="hidden"
                               textOverflow="ellipsis"
                               whiteSpace="nowrap"
                             >
                               {problem.title}
                             </Text>
                          )}
                        </Table.Cell>
                        <Table.Cell px={{ base: 3, md: 5 }} py={3}>
                          <Badge 
                            colorPalette={getDifficultyColor(problem.difficulty)} 
                            variant="subtle" 
                            size="sm"
                            rounded="md"
                            fontWeight="600"
                          >
                            {problem.difficulty}
                          </Badge>
                        </Table.Cell>
                        <Table.Cell px={{ base: 3, md: 5 }} py={3}>
                          <Badge 
                            colorPalette={getCategoryColor(problem.category)} 
                            variant="subtle" 
                            size="sm"
                            rounded="md"
                            fontWeight="600"
                          >
                            {problem.category}
                          </Badge>
                        </Table.Cell>
                        <Table.Cell px={{ base: 3, md: 5 }} py={3}>
                          <HStack justify="space-between" width="full">
                            <Text fontSize="sm" color={subtleText} fontWeight="500">
                              {new Date(problem.dateAdded).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </Text>
                            <IconButton 
                              onClick={() => setProblemToDelete(problem.id)}
                              variant="ghost"
                              colorPalette="red"
                              size="xs"
                              aria-label="Delete"
                              css={{
                                opacity: 0,
                                ".group:hover &": { opacity: 1 },
                              }}
                              transition="opacity 0.15s"
                            >
                              <Trash2 size={13} />
                            </IconButton>
                          </HStack>
                        </Table.Cell>
                      </Table.Row>
                    ))
                  )}
                </Table.Body>
              </Table.Root>
            </Box>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box px={{ base: 4, md: 6 }} py={3} borderTopWidth="1px" borderColor={glassBorder}>
                <HStack justify="space-between" align="center">
                  <Text fontSize="xs" color={subtleText} fontWeight="500">
                    {sortedProblems.length} results
                  </Text>
                  
                  <PaginationRoot 
                    count={sortedProblems.length} 
                    pageSize={ITEMS_PER_PAGE} 
                    page={currentPage}
                    onPageChange={(e) => setCurrentPage(e.page)}
                    size="xs"
                    variant="subtle"
                  >
                    <HStack>
                      <PaginationPrevTrigger />
                      <PaginationItems />
                      <PaginationNextTrigger />
                    </HStack>
                  </PaginationRoot>
                </HStack>
              </Box>
            )}
          </Box>
        </Stack>
      </Container>

      {/* ─── Footer ────────────────────────────────────────── */}
      <Box borderTopWidth="1px" borderColor={glassBorder} mt={8}>
        <Container maxW="7xl" px={{ base: 4, md: 8 }} py={5}>
          <HStack justify="space-between" align="center">
            <Text fontSize="xs" color={subtleText} fontWeight="500">
              © {new Date().getFullYear()} LeetTrack
            </Text>
            <Text fontSize="xs" color={subtleText} fontWeight="500">
              Build your future, one problem at a time.
            </Text>
          </HStack>
        </Container>
      </Box>

      {/* ─── Delete Dialog ─────────────────────────────────── */}
      <DialogRoot 
        open={!!problemToDelete} 
        onOpenChange={() => setProblemToDelete(null)}
        placement="center"
        size={{ base: "xs", sm: "sm" }}
      >
        <DialogContent 
          bg={glassBg} 
          backdropFilter="blur(20px)"
          borderColor={glassBorder} 
          borderRadius="xl"
          shadow="2xl"
          m={4}
        >
          <DialogHeader>
            <DialogTitle fontWeight="700" color={headingColor}>Delete problem?</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <Text color={subtleText} fontSize="sm">
              This action cannot be undone. The problem will be permanently removed.
            </Text>
          </DialogBody>
          <DialogFooter>
            <DialogActionTrigger asChild>
              <Button variant="ghost" size="sm" fontWeight="600">Cancel</Button>
            </DialogActionTrigger>
            <Button colorPalette="red" size="sm" onClick={confirmDelete} fontWeight="600">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>
    </Box>
  );
}
