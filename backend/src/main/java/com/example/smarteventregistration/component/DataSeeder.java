package com.example.smarteventregistration.component;

import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("DataSeeder: Starting seeding...");
        try {
            createPersonIfNotFound("attendee@example.com", "Attendee", "User", Person.Role.ATTENDEE);
            createPersonIfNotFound("organizer@example.com", "Event", "Organizer", Person.Role.EVENT_ORGANIZER);
            createPersonIfNotFound("org-admin@example.com", "Org", "Admin", Person.Role.ORG_ADMIN);
            createPersonIfNotFound("admin@example.com", "System", "Admin", Person.Role.SYSTEM_ADMIN);
            createPersonIfNotFound("scanner@example.com", "Scanner", "Operator", Person.Role.SCANNER_OPERATOR);

            // Seed Events
            seedEvents();

            System.out.println("DataSeeder: Schema seeding completed successfully.");
        } catch (Exception e) {
            System.err.println("DataSeeder: Error during seeding!");
            e.printStackTrace();
        }
    }

    @Autowired
    private com.example.smarteventregistration.repository.EventRepository eventRepository;

    @Autowired
    private com.example.smarteventregistration.repository.OrganizerRepository organizerRepository;

    private void seedEvents() {
        // Check if we already have seeded events (look for specific seeded event titles)
        long existingSeededEvents = eventRepository.findAll().stream()
                .filter(e -> e.getTitle().contains("Kigali Music Festival") || 
                            e.getTitle().contains("Rwanda Tech Summit") ||
                            e.getTitle().contains("Rwanda Food & Wine Festival") ||
                            e.getTitle().contains("Digital Skills Training") ||
                            e.getTitle().contains("Rwanda Art Exhibition") ||
                            e.getTitle().contains("Kigali Marathon"))
                .count();
        
        // Only skip if we already have our seeded events
        if (existingSeededEvents >= 6) {
            System.out.println("Seeded events already exist. Skipping event seeding.");
            return;
        }
        
        // If we have some events but not our seeded ones, add them anyway
        System.out.println("Adding new events to database...");

        Person eventOrganizer = personRepository.findByEmail("organizer@example.com").orElse(null);
        if (eventOrganizer == null)
            return;

        // Ensure Organizer Entity exists (OneToOne mapping requires it)
        com.example.smarteventregistration.entity.Organizer organizer = eventOrganizer.getOrganizer();
        if (organizer == null) {
            organizer = new com.example.smarteventregistration.entity.Organizer();
            organizer.setPerson(eventOrganizer);
            organizer.setOrganizationName("Global Events Inc.");
            organizer.setRole(com.example.smarteventregistration.entity.Organizer.OrganizerRole.ORGANIZER);
            organizerRepository.save(organizer);
        }

        // Ensure Org Admin also has an Organizer entity
        Person orgAdmin = personRepository.findByEmail("org-admin@example.com").orElse(null);
        if (orgAdmin != null) {
            com.example.smarteventregistration.entity.Organizer orgAdminOrganizer = orgAdmin.getOrganizer();
            if (orgAdminOrganizer == null) {
                orgAdminOrganizer = new com.example.smarteventregistration.entity.Organizer();
                orgAdminOrganizer.setPerson(orgAdmin);
                orgAdminOrganizer.setOrganizationName("Global Events Inc.");
                orgAdminOrganizer.setRole(com.example.smarteventregistration.entity.Organizer.OrganizerRole.ADMIN);
                organizerRepository.save(orgAdminOrganizer);
            }
        }

        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        
        // Helper method to create event only if it doesn't exist, or update if it has the old duplicate image
        java.util.function.Consumer<com.example.smarteventregistration.entity.Event> createEventIfNotExists = (event) -> {
            java.util.Optional<com.example.smarteventregistration.entity.Event> existing = eventRepository.findAll().stream()
                .filter(e -> e.getTitle().equals(event.getTitle()))
                .findFirst();
            
            if (existing.isPresent()) {
                com.example.smarteventregistration.entity.Event existingEvent = existing.get();
                // Update image if it's using the old duplicate image
                String oldDuplicateImage = "https://images.unsplash.com/photo-1459749411177-0473ef4884f3?auto=format&fit=crop&w=1000&q=80";
                if (oldDuplicateImage.equals(existingEvent.getImageUrl()) && !oldDuplicateImage.equals(event.getImageUrl())) {
                    existingEvent.setImageUrl(event.getImageUrl());
                    eventRepository.save(existingEvent);
                    System.out.println("Updated image for existing event: " + event.getTitle());
                } else {
                    System.out.println("Event already exists: " + event.getTitle());
                }
            } else {
                eventRepository.save(event);
                System.out.println("Created event: " + event.getTitle());
            }
        };
        
        // Also update any existing events that might have the duplicate image
        String oldDuplicateImage = "https://images.unsplash.com/photo-1459749411177-0473ef4884f3?auto=format&fit=crop&w=1000&q=80";
        eventRepository.findAll().stream()
            .filter(e -> oldDuplicateImage.equals(e.getImageUrl()))
            .forEach(e -> {
                // Assign different images based on event title/description
                String newImageUrl;
                if (e.getTitle().toLowerCase().contains("music") || e.getTitle().toLowerCase().contains("festival")) {
                    newImageUrl = "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=80"; // Music festival
                } else if (e.getTitle().toLowerCase().contains("college") || e.getTitle().toLowerCase().contains("education") || e.getTitle().toLowerCase().contains("fair")) {
                    newImageUrl = "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80"; // Education/College
                } else {
                    newImageUrl = "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80"; // Generic event
                }
                e.setImageUrl(newImageUrl);
                eventRepository.save(e);
                System.out.println("Updated duplicate image for event: " + e.getTitle() + " -> " + newImageUrl);
            });
        
        // ========== MUSIC CATEGORY ==========
        com.example.smarteventregistration.entity.Event musicEvent1 = new com.example.smarteventregistration.entity.Event();
        musicEvent1.setTitle("Kigali Music Festival 2025");
        musicEvent1.setDescription("A weekend of music and culture featuring top African artists. Join us for an unforgettable music festival experience with live performances, DJ sets, and cultural celebrations.");
        musicEvent1.setLocation("Amahoro Stadium, Kigali");
        musicEvent1.setStartDateTime(now.plusDays(45));
        musicEvent1.setEndDateTime(now.plusDays(47));
        musicEvent1.setMaxCapacity(5000);
        musicEvent1.setOrganizer(organizer);
        musicEvent1.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        musicEvent1.setPrice(10000.0);
        musicEvent1.setImageUrl("https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(musicEvent1);

        com.example.smarteventregistration.entity.Event musicEvent2 = new com.example.smarteventregistration.entity.Event();
        musicEvent2.setTitle("Rwanda Jazz Concert Series");
        musicEvent2.setDescription("Experience smooth jazz performances by renowned international and local jazz musicians. An evening of sophisticated music in an intimate setting.");
        musicEvent2.setLocation("Kigali Serena Hotel, Kigali");
        musicEvent2.setStartDateTime(now.plusDays(20));
        musicEvent2.setEndDateTime(now.plusDays(20).plusHours(4));
        musicEvent2.setMaxCapacity(300);
        musicEvent2.setOrganizer(organizer);
        musicEvent2.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        musicEvent2.setPrice(15000.0);
        musicEvent2.setImageUrl("https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(musicEvent2);

        // ========== BUSINESS CATEGORY ==========
        com.example.smarteventregistration.entity.Event businessEvent1 = new com.example.smarteventregistration.entity.Event();
        businessEvent1.setTitle("Rwanda Tech Summit 2025");
        businessEvent1.setDescription("The biggest tech conference in East Africa. Join industry leaders, entrepreneurs, and innovators for networking, workshops, and keynote presentations on the future of technology.");
        businessEvent1.setLocation("Kigali Convention Center, Kigali");
        businessEvent1.setStartDateTime(now.plusDays(30));
        businessEvent1.setEndDateTime(now.plusDays(32));
        businessEvent1.setMaxCapacity(1000);
        businessEvent1.setOrganizer(organizer);
        businessEvent1.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        businessEvent1.setPrice(25000.0);
        businessEvent1.setImageUrl("https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(businessEvent1);

        com.example.smarteventregistration.entity.Event businessEvent2 = new com.example.smarteventregistration.entity.Event();
        businessEvent2.setTitle("East Africa Business Networking Conference");
        businessEvent2.setDescription("Connect with business leaders, investors, and entrepreneurs across East Africa. Features panel discussions, networking sessions, and business matchmaking opportunities.");
        businessEvent2.setLocation("Marriott Hotel, Kigali");
        businessEvent2.setStartDateTime(now.plusDays(60));
        businessEvent2.setEndDateTime(now.plusDays(61));
        businessEvent2.setMaxCapacity(500);
        businessEvent2.setOrganizer(organizer);
        businessEvent2.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        businessEvent2.setPrice(30000.0);
        businessEvent2.setImageUrl("https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1000&q=80");
        eventRepository.save(businessEvent2);

        com.example.smarteventregistration.entity.Event businessEvent3 = new com.example.smarteventregistration.entity.Event();
        businessEvent3.setTitle("Startup Pitch Workshop");
        businessEvent3.setDescription("Learn how to pitch your startup effectively to investors. Interactive workshop with expert mentors, practice sessions, and feedback opportunities.");
        businessEvent3.setLocation("Innovation Hub, Kigali");
        businessEvent3.setStartDateTime(now.plusDays(15));
        businessEvent3.setEndDateTime(now.plusDays(15).plusHours(6));
        businessEvent3.setMaxCapacity(100);
        businessEvent3.setOrganizer(organizer);
        businessEvent3.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        businessEvent3.setPrice(20000.0);
        businessEvent3.setImageUrl("https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(businessEvent3);

        // ========== FOOD & DRINK CATEGORY ==========
        com.example.smarteventregistration.entity.Event foodEvent1 = new com.example.smarteventregistration.entity.Event();
        foodEvent1.setTitle("Rwanda Food & Wine Festival");
        foodEvent1.setDescription("Savor the best of Rwandan cuisine and international wines. Featuring local chefs, food tastings, cooking demonstrations, and wine pairings.");
        foodEvent1.setLocation("Kigali Heights, Kigali");
        foodEvent1.setStartDateTime(now.plusDays(25));
        foodEvent1.setEndDateTime(now.plusDays(26));
        foodEvent1.setMaxCapacity(400);
        foodEvent1.setOrganizer(organizer);
        foodEvent1.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        foodEvent1.setPrice(12000.0);
        foodEvent1.setImageUrl("https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(foodEvent1);

        com.example.smarteventregistration.entity.Event foodEvent2 = new com.example.smarteventregistration.entity.Event();
        foodEvent2.setTitle("Coffee Tasting & Cupping Experience");
        foodEvent2.setDescription("Discover Rwanda's world-renowned coffee. Learn about coffee processing, participate in cupping sessions, and taste different coffee varieties from local farms.");
        foodEvent2.setLocation("Question Coffee Cafe, Kigali");
        foodEvent2.setStartDateTime(now.plusDays(12));
        foodEvent2.setEndDateTime(now.plusDays(12).plusHours(3));
        foodEvent2.setMaxCapacity(50);
        foodEvent2.setOrganizer(organizer);
        foodEvent2.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        foodEvent2.setPrice(8000.0);
        foodEvent2.setImageUrl("https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(foodEvent2);

        com.example.smarteventregistration.entity.Event foodEvent3 = new com.example.smarteventregistration.entity.Event();
        foodEvent3.setTitle("Culinary Masterclass: Traditional Rwandan Cooking");
        foodEvent3.setDescription("Learn to cook authentic Rwandan dishes from expert chefs. Hands-on cooking class featuring traditional recipes and modern culinary techniques.");
        foodEvent3.setLocation("Culinary School, Kigali");
        foodEvent3.setStartDateTime(now.plusDays(18));
        foodEvent3.setEndDateTime(now.plusDays(18).plusHours(4));
        foodEvent3.setMaxCapacity(30);
        foodEvent3.setOrganizer(organizer);
        foodEvent3.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        foodEvent3.setPrice(15000.0);
        foodEvent3.setImageUrl("https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(foodEvent3);

        // ========== EDUCATION CATEGORY ==========
        com.example.smarteventregistration.entity.Event educationEvent1 = new com.example.smarteventregistration.entity.Event();
        educationEvent1.setTitle("Digital Skills Training Workshop");
        educationEvent1.setDescription("Comprehensive training on digital marketing, web development, and data analytics. Perfect for professionals looking to upskill and advance their careers.");
        educationEvent1.setLocation("University of Rwanda, Kigali");
        educationEvent1.setStartDateTime(now.plusDays(22));
        educationEvent1.setEndDateTime(now.plusDays(24));
        educationEvent1.setMaxCapacity(200);
        educationEvent1.setOrganizer(organizer);
        educationEvent1.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        educationEvent1.setPrice(35000.0);
        educationEvent1.setImageUrl("https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(educationEvent1);

        com.example.smarteventregistration.entity.Event educationEvent2 = new com.example.smarteventregistration.entity.Event();
        educationEvent2.setTitle("Leadership Development Course");
        educationEvent2.setDescription("Intensive leadership training program for managers and executives. Learn effective leadership strategies, team management, and organizational development.");
        educationEvent2.setLocation("Kigali Business School, Kigali");
        educationEvent2.setStartDateTime(now.plusDays(40));
        educationEvent2.setEndDateTime(now.plusDays(42));
        educationEvent2.setMaxCapacity(80);
        educationEvent2.setOrganizer(organizer);
        educationEvent2.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        educationEvent2.setPrice(50000.0);
        educationEvent2.setImageUrl("https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(educationEvent2);

        com.example.smarteventregistration.entity.Event educationEvent3 = new com.example.smarteventregistration.entity.Event();
        educationEvent3.setTitle("Python Programming Bootcamp");
        educationEvent3.setDescription("Learn Python programming from scratch. Hands-on coding sessions, real-world projects, and expert guidance. Suitable for beginners and intermediate learners.");
        educationEvent3.setLocation("Tech Hub, Kigali");
        educationEvent3.setStartDateTime(now.plusDays(35));
        educationEvent3.setEndDateTime(now.plusDays(37));
        educationEvent3.setMaxCapacity(60);
        educationEvent3.setOrganizer(organizer);
        educationEvent3.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        educationEvent3.setPrice(40000.0);
        educationEvent3.setImageUrl("https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(educationEvent3);

        // ========== ARTS & CULTURE CATEGORY ==========
        com.example.smarteventregistration.entity.Event artsEvent1 = new com.example.smarteventregistration.entity.Event();
        artsEvent1.setTitle("Rwanda Art Exhibition: Contemporary Voices");
        artsEvent1.setDescription("Explore contemporary Rwandan art featuring paintings, sculptures, and installations by emerging and established artists. Opening reception with artist talks.");
        artsEvent1.setLocation("Inema Arts Center, Kigali");
        artsEvent1.setStartDateTime(now.plusDays(10));
        artsEvent1.setEndDateTime(now.plusDays(30));
        artsEvent1.setMaxCapacity(200);
        artsEvent1.setOrganizer(organizer);
        artsEvent1.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        artsEvent1.setPrice(5000.0);
        artsEvent1.setImageUrl("https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(artsEvent1);

        com.example.smarteventregistration.entity.Event artsEvent2 = new com.example.smarteventregistration.entity.Event();
        artsEvent2.setTitle("Traditional Dance Performance: Intore Warriors");
        artsEvent2.setDescription("Experience the rich cultural heritage of Rwanda through traditional Intore warrior dances. Authentic performances showcasing Rwandan history and culture.");
        artsEvent2.setLocation("Cultural Village, Kigali");
        artsEvent2.setStartDateTime(now.plusDays(28));
        artsEvent2.setEndDateTime(now.plusDays(28).plusHours(2));
        artsEvent2.setMaxCapacity(300);
        artsEvent2.setOrganizer(organizer);
        artsEvent2.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        artsEvent2.setPrice(7000.0);
        artsEvent2.setImageUrl("https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(artsEvent2);

        com.example.smarteventregistration.entity.Event artsEvent3 = new com.example.smarteventregistration.entity.Event();
        artsEvent3.setTitle("Film Screening: Rwandan Cinema Night");
        artsEvent3.setDescription("Watch award-winning Rwandan films followed by Q&A sessions with directors. Celebrating local cinema and storytelling.");
        artsEvent3.setLocation("Cinema Center, Kigali");
        artsEvent3.setStartDateTime(now.plusDays(14));
        artsEvent3.setEndDateTime(now.plusDays(14).plusHours(4));
        artsEvent3.setMaxCapacity(150);
        artsEvent3.setOrganizer(organizer);
        artsEvent3.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        artsEvent3.setPrice(6000.0);
        artsEvent3.setImageUrl("https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80");
        eventRepository.save(artsEvent3);

        // ========== SPORTS & FITNESS CATEGORY ==========
        com.example.smarteventregistration.entity.Event sportsEvent1 = new com.example.smarteventregistration.entity.Event();
        sportsEvent1.setTitle("Kigali Marathon 2025");
        sportsEvent1.setDescription("Join thousands of runners in Rwanda's premier marathon event. Choose from full marathon, half marathon, or 10K race. All proceeds support local charities.");
        sportsEvent1.setLocation("Amahoro Stadium, Kigali");
        sportsEvent1.setStartDateTime(now.plusDays(50));
        sportsEvent1.setEndDateTime(now.plusDays(50).plusHours(6));
        sportsEvent1.setMaxCapacity(5000);
        sportsEvent1.setOrganizer(organizer);
        sportsEvent1.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        sportsEvent1.setPrice(8000.0);
        sportsEvent1.setImageUrl("https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(sportsEvent1);

        com.example.smarteventregistration.entity.Event sportsEvent2 = new com.example.smarteventregistration.entity.Event();
        sportsEvent2.setTitle("Yoga & Wellness Retreat");
        sportsEvent2.setDescription("Rejuvenate your mind and body with daily yoga sessions, meditation, and wellness workshops. Set in a peaceful environment with healthy meals included.");
        sportsEvent2.setLocation("Wellness Center, Kigali");
        sportsEvent2.setStartDateTime(now.plusDays(33));
        sportsEvent2.setEndDateTime(now.plusDays(35));
        sportsEvent2.setMaxCapacity(40);
        sportsEvent2.setOrganizer(organizer);
        sportsEvent2.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        sportsEvent2.setPrice(45000.0);
        sportsEvent2.setImageUrl("https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(sportsEvent2);

        com.example.smarteventregistration.entity.Event sportsEvent3 = new com.example.smarteventregistration.entity.Event();
        sportsEvent3.setTitle("Basketball Tournament: East Africa Cup");
        sportsEvent3.setDescription("Watch exciting basketball games featuring top teams from Rwanda, Kenya, Uganda, and Tanzania. Championship finals with live entertainment.");
        sportsEvent3.setLocation("BK Arena, Kigali");
        sportsEvent3.setStartDateTime(now.plusDays(55));
        sportsEvent3.setEndDateTime(now.plusDays(58));
        sportsEvent3.setMaxCapacity(10000);
        sportsEvent3.setOrganizer(organizer);
        sportsEvent3.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        sportsEvent3.setPrice(5000.0);
        sportsEvent3.setImageUrl("https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(sportsEvent3);

        com.example.smarteventregistration.entity.Event sportsEvent4 = new com.example.smarteventregistration.entity.Event();
        sportsEvent4.setTitle("Cycling Challenge: Kigali Hills Ride");
        sportsEvent4.setDescription("Challenge yourself with a scenic cycling route through Kigali's hills. Multiple distance options for all fitness levels. Refreshments and support vehicles provided.");
        sportsEvent4.setLocation("Starting Point: Kigali City Center");
        sportsEvent4.setStartDateTime(now.plusDays(38));
        sportsEvent4.setEndDateTime(now.plusDays(38).plusHours(5));
        sportsEvent4.setMaxCapacity(200);
        sportsEvent4.setOrganizer(organizer);
        sportsEvent4.setStatus(com.example.smarteventregistration.entity.Event.EventStatus.ACTIVE);
        sportsEvent4.setPrice(10000.0);
        sportsEvent4.setImageUrl("https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1000&q=80");
        createEventIfNotExists.accept(sportsEvent4);

        System.out.println("Event seeding completed. Total events in database: " + eventRepository.count());
    }

    private void createPersonIfNotFound(String email, String firstName, String lastName, Person.Role role) {
        if (!personRepository.existsByEmail(email)) {
            Person person = new Person();
            person.setFirstName(firstName);
            person.setLastName(lastName);
            person.setEmail(email);
            person.setPasswordHash(passwordEncoder.encode("password123")); // Default password
            person.setRole(role);
            person.setEnabled(true); // Auto-enable seeded users
            person.setPhoneNumber("+1234567890");
            personRepository.save(person);
            System.out.println("Seeded user: " + email + " (" + role + ")");
        }
    }
}
