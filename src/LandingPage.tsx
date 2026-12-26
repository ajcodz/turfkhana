import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Container,
  Heading,
  Text,
  SimpleGrid,
  VStack,
  HStack,
  Badge,
  Flex,
  Icon,
  Alert,
} from "@chakra-ui/react";
import { useColorModeValue } from "./components/ui/color-mode";
import { Calendar, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useTurfs } from "./useLandingPage";
import { useGeolocation } from "./hooks/useGeolocation";
import { calculateDistanceKm } from "./utils/distance";
import { TurfCard, TurfCardSkeleton } from "./turfs/TurfCard";
import { turfPhotos } from "./turfs/turfPhotos";

function shuffled<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const LandingPage: React.FC = () => {
  const { data: turfs = [], isLoading, isError } = useTurfs();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const location = useGeolocation();

  // Stable sorting preserves this order for ties, including missing coordinates.
  const randomized = useMemo(() => shuffled(turfs), [turfs]);
  const turfsWithDistance = randomized.map((turf) => {
    const hasCoords = turf.lat != null && turf.lng != null;
    const distanceKm =
      location.status === "success" && hasCoords
        ? calculateDistanceKm(
            location.latitude!,
            location.longitude!,
            turf.lat as number,
            turf.lng as number,
          )
        : null;
    const hasPhoto = turfPhotos(turf).some(url => url?.trim());
    return { ...turf, distanceKm, hasPhoto };
  });

  // Derive filtered + sorted turfs from API data
  const categoryFiltered =
    selectedCategory === "All"
      ? turfsWithDistance
      : turfsWithDistance.filter(
          (turf) => turf.type?.toLowerCase() === selectedCategory.toLowerCase(),
        );

  const filteredTurfs = categoryFiltered
    .sort((a, b) => {
      if (a.hasPhoto !== b.hasPhoto) return a.hasPhoto ? -1 : 1;
      if (a.distanceKm === b.distanceKm) return 0;
      return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
    })
    .slice(0, 4);

  const heroGradientFrom = useColorModeValue("green.50", "gray.900");
  const heroGradientTo = useColorModeValue("teal.50", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const badgeBg = useColorModeValue("green.100", "green.900");
  const badgeColor = useColorModeValue("green.800", "green.100");

  const categories = ["All", "Cricket", "Futsal"];

  return (
    <Box minH="100vh">
      {/* Hero Section */}
      <Box
        bgGradient="to-br"
        gradientFrom={heroGradientFrom}
        gradientTo={heroGradientTo}
        py={{ base: 16, md: 24 }}
        px={4}
        position="relative"
        overflow="hidden"
      >
        <Container maxW="container.xl">
          <VStack gap={6} textAlign="center" py={8}>
            <Badge
              bg={badgeBg}
              color={badgeColor}
              colorPalette="green"
              fontSize="sm"
              px={3}
              py={1}
              borderRadius="full"
            >
              Book Your Perfect Turf
            </Badge>
            <Heading
              as="h1"
              size={{ base: "2xl", md: "3xl", lg: "6xl" }}
              fontWeight="bold"
              lineHeight="shorter"
              maxW="4xl"
            >
              Find & Book Premium Indoor Turfs in{" "}
              <Text as="span" color="green.500">
                Minutes
              </Text>
            </Heading>
            <Text
              fontSize={{ base: "lg", md: "xl" }}
              color="fg.muted"
              maxW="2xl"
            >
              Experience the best indoor cricket and futsal facilities across
              Lahore. Book instantly, play immediately.
            </Text>
            <Link to="/turf-details/1">
              <Button
                colorPalette="green"
                size="lg"
                px={8}
                py={6}
                fontSize="lg"
                borderRadius="full"
                _hover={{ transform: "translateY(-2px)", shadow: "xl" }}
                transition="all 0.2s"
              >
                Book a Turf
              </Button>
            </Link>
            <HStack gap={8} pt={4} flexWrap="wrap" justify="center">
              <HStack>
                <Icon as={MapPin} color="green.500" />
                <Text fontSize="sm" color="fg.muted">
                  15+ Locations
                </Text>
              </HStack>
              <HStack>
                <Icon as={Calendar} color="green.500" />
                <Text fontSize="sm" color="fg.muted">
                  24/7 Booking
                </Text>
              </HStack>
              <HStack>
                <Icon as={Users} color="green.500" />
                <Text fontSize="sm" color="fg.muted">
                  5000+ Players
                </Text>
              </HStack>
            </HStack>
          </VStack>
        </Container>
      </Box>

      {/* Categories Section */}
      <Container maxW="container.xl" pb={12}>
        <VStack gap={8} align="stretch">
          <Box textAlign="center">
            <Heading as="h2" size="xl" mb={2}>
              Browse by Category
            </Heading>
            <Text color="fg.muted" fontSize="lg">
              Choose your sport and find the perfect venue
            </Text>
          </Box>

          <Flex justify="center" gap={4} flexWrap="wrap">
            {categories.map((category) => (
              <Button
                key={category}
                variant={category === selectedCategory ? "solid" : "outline"}
                colorPalette="green"
                size="lg"
                borderRadius="full"
                px={8}
                onClick={() => {
                  setSelectedCategory(category);
                }}
              >
                {category}
              </Button>
            ))}
          </Flex>
        </VStack>
      </Container>

      {/* Available Turfs Section */}
      <Box bg={useColorModeValue("gray.50", "gray.800")} py={16}>
        <Container maxW="container.xl">
          <VStack gap={8} align="stretch">
            <Box>
              <Heading as="h2" size="xl" mb={2}>
                Available Turfs
              </Heading>
              <Text color="fg.muted" fontSize="lg">
                {location.status === "success"
                  ? "Turfs with photos appear first, then we sort by distance."
                  : "Explore a selection of turfs, starting with those that have photos."}
              </Text>
              {location.status === "denied" && (
                <Text fontSize="sm" color="orange.500" mt={1}>
                  Enable location access to see distances where available.
                </Text>
              )}
            </Box>

            {/* Loading State */}
            {isLoading && (
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 3, xl: 4 }} gap={6}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <TurfCardSkeleton key={i} />
                ))}
              </SimpleGrid>
            )}

            {/* Error State */}
            {isError && (
              <Alert.Root status="error" borderRadius="lg">
                <Alert.Description>
                  Failed to load turfs. Please try again later.
                </Alert.Description>
              </Alert.Root>
            )}

            {/* Turfs Grid */}
            {!isLoading && !isError && filteredTurfs.length > 0 && (
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 3, xl: 4 }} gap={6}>
                {filteredTurfs.map((turf) => (
                  <TurfCard key={turf.id} turf={turf} />
                ))}
              </SimpleGrid>
            )}

            {/* Empty State */}
            {!isLoading && !isError && filteredTurfs.length === 0 && (
              <VStack
                py={14}
                gap={3}
                borderWidth="2px"
                borderStyle="dashed"
                borderColor={borderColor}
                borderRadius="xl"
              >
                <Icon as={MapPin} boxSize={10} color="fg.subtle" />
                <Text color="fg.muted" fontSize="lg">
                  No {selectedCategory.toLowerCase()} turfs available right now.
                </Text>
                {selectedCategory !== "All" && (
                  <Button
                    variant="outline"
                    colorPalette="green"
                    size="sm"
                    borderRadius="full"
                    onClick={() => setSelectedCategory("All")}
                  >
                    Show all turfs
                  </Button>
                )}
              </VStack>
            )}

            {!isLoading && !isError && (
              <Flex justify="center" pt={4}>
                <Button
                  asChild
                  variant="outline"
                  colorPalette="green"
                  size="lg"
                  borderRadius="full"
                  px={8}
                >
                  <Link to="/turfs">View All Turfs</Link>
                </Button>
              </Flex>
            )}
          </VStack>
        </Container>
      </Box>

      {/* Footer CTA */}
      <Box bg="green.500" py={16} px={4}>
        <Container maxW="container.xl">
          <VStack gap={6} textAlign="center">
            <Heading as="h2" size="xl" color="white">
              Ready to Play?
            </Heading>
            <Text fontSize="lg" color="white" opacity={0.9} maxW="2xl">
              Join thousands of players who trust TurfKhana for their sports
              venue needs
            </Text>
            <Link to="/turf-details/1">
              <Button
                size="lg"
                bg="white"
                color="green.500"
                px={8}
                py={6}
                fontSize="lg"
                borderRadius="full"
                _hover={{ bg: "gray.100", transform: "translateY(-2px)" }}
                transition="all 0.2s"
              >
                Start Booking Now
              </Button>
            </Link>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
