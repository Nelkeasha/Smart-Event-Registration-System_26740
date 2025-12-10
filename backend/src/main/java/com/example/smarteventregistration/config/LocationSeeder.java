package com.example.smarteventregistration.config;

import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Location.LocationType;
import com.example.smarteventregistration.repository.LocationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Component
public class LocationSeeder implements CommandLineRunner {

        @Autowired
        private LocationRepository locationRepository;

        @Override
        public void run(String... args) throws Exception {
                seed(false);
        }

        public String seed(boolean force) {
                if (force) {
                        locationRepository.deleteAll();
                        counter = 1;
                } else if (locationRepository.count() > 0) {
                        return "Database already contains locations. Seeding skipped.";
                }

                System.out.println("Seeding Location Data...");
                seedLocations();
                System.out.println("Location Data Seeding Completed.");
                return "Seeding completed successfully with " + locationRepository.count() + " locations.";
        }

        private void seedLocations() {
                // Data Structure mirroring rwanda-locations.js
                // Province -> District -> Sector -> Cell -> [Villages]

                Map<String, Map<String, Map<String, Map<String, List<String>>>>> data = new HashMap<>();

                // KIGALI CITY
                Map<String, Map<String, Map<String, List<String>>>> kigali = new HashMap<>();

                // Gasabo
                Map<String, Map<String, List<String>>> gasabo = new HashMap<>();
                gasabo.put("Bumbogo", Map.of(
                                "Bweramvura", Arrays.asList("Agatare", "Kajevuba", "Kibaza"),
                                "Kamashashi", Arrays.asList("Cyahinda", "Gacurabwenge", "Kajevuba")));
                gasabo.put("Gikomero", Map.of(
                                "Cyambwe", Arrays.asList("Gahara", "Kajevuba", "Munini"),
                                "Murambi", Arrays.asList("Cyivugiza", "Gahengeri", "Kajevuba")));
                gasabo.put("Kacyiru", Map.of(
                                "Kamatamu", Arrays.asList("Gacuriro", "Kimihurura", "Nyarutarama"),
                                "Kibagabaga", Arrays.asList("Kibagabaga", "Remera", "Rukiri")));
                kigali.put("Gasabo", gasabo);

                // Kicukiro
                Map<String, Map<String, List<String>>> kicukiro = new HashMap<>();
                kicukiro.put("Gahanga", Map.of(
                                "Karembure", Arrays.asList("Bwiza", "Cyahafi", "Karembure"),
                                "Nyarurama", Arrays.asList("Gahanga", "Kanserege", "Nyarurama")));
                kicukiro.put("Gikondo", Map.of(
                                "Gikondo", Arrays.asList("Industrial", "Nyanza", "Plateau"),
                                "Kabuga", Arrays.asList("Kabuga", "Karuruma", "Masaka")));
                kicukiro.put("Niboye", Map.of(
                                "Gatenga", Arrays.asList("Gatenga", "Kagarama", "Kigali"),
                                "Kigarama", Arrays.asList("Akaruvusha", "Kigarama", "Nyanza")));
                kigali.put("Kicukiro", kicukiro);

                // Nyarugenge
                Map<String, Map<String, List<String>>> nyarugenge = new HashMap<>();
                nyarugenge.put("Gitega", Map.of(
                                "Cyahafi", Arrays.asList("Cyahafi", "Gitega", "Kanyinya"),
                                "Muhima", Arrays.asList("Kacyiru", "Muhima", "Nyarugenge")));
                nyarugenge.put("Kigali", Map.of(
                                "Amahoro", Arrays.asList("Amahoro", "Biryogo", "Kigali"),
                                "Nyarugenge", Arrays.asList("Gisozi", "Nyarugenge", "Rwezamenyo")));
                nyarugenge.put("Nyamirambo", Map.of(
                                "Cyivugiza", Arrays.asList("Biryogo", "Cyivugiza", "Nyakabanda"),
                                "Nyakabanda", Arrays.asList("Cyivugiza", "Muhima", "Nyakabanda")));
                kigali.put("Nyarugenge", nyarugenge);

                data.put("Kigali City", kigali);

                // EASTERN PROVINCE
                Map<String, Map<String, Map<String, List<String>>>> eastern = new HashMap<>();

                // Bugesera
                Map<String, Map<String, List<String>>> bugesera = new HashMap<>();
                bugesera.put("Gashora", Map.of(
                                "Kamabuye", Arrays.asList("Gako", "Kamabuye", "Rweru"),
                                "Ntarama", Arrays.asList("Musenyi", "Ntarama", "Nyamata")));
                bugesera.put("Juru", Map.of(
                                "Juru", Arrays.asList("Karambi", "Mushirarungu", "Rwabicuma"),
                                "Musenyi", Arrays.asList("Gashora", "Musenyi", "Nyamata")));
                eastern.put("Bugesera", bugesera);

                // Kayonza
                Map<String, Map<String, List<String>>> kayonza = new HashMap<>();
                kayonza.put("Gahini", Map.of(
                                "Gahini", Arrays.asList("Gahini", "Kabare", "Rukara"),
                                "Kabare", Arrays.asList("Gahini", "Kabare", "Mukarange")));
                kayonza.put("Kabarondo", Map.of(
                                "Kabarondo", Arrays.asList("Gahara", "Kabarondo", "Nyamirama"),
                                "Mwiri", Arrays.asList("Kabarondo", "Mwiri", "Rwinkwavu")));
                eastern.put("Kayonza", kayonza);

                data.put("Eastern Province", eastern);

                // NORTHERN PROVINCE
                Map<String, Map<String, Map<String, List<String>>>> northern = new HashMap<>();

                // Musanze
                Map<String, Map<String, List<String>>> musanze = new HashMap<>();
                musanze.put("Cyuve", Map.of(
                                "Cyuve", Arrays.asList("Buhoma", "Cyuve", "Ruhengeri"),
                                "Gaseke", Arrays.asList("Cyuve", "Gaseke", "Kinigi")));
                musanze.put("Muhoza", Map.of(
                                "Cyanya", Arrays.asList("Cyanya", "Kabaya", "Muhoza"),
                                "Muhoza", Arrays.asList("Gasiza", "Muhoza", "Ruhengeri")));
                northern.put("Musanze", musanze);

                // Gicumbi
                Map<String, Map<String, List<String>>> gicumbi = new HashMap<>();
                gicumbi.put("Byumba", Map.of(
                                "Byumba", Arrays.asList("Byumba", "Bwisige", "Kajevuba"),
                                "Bwisige", Arrays.asList("Byumba", "Bwisige", "Manyagiro")));
                northern.put("Gicumbi", gicumbi);

                data.put("Northern Province", northern);

                // SOUTHERN PROVINCE
                Map<String, Map<String, Map<String, List<String>>>> southern = new HashMap<>();

                // Huye
                Map<String, Map<String, List<String>>> huye = new HashMap<>();
                huye.put("Huye", Map.of(
                                "Butare", Arrays.asList("Butare", "Matyazo", "Ngoma"),
                                "Matyazo", Arrays.asList("Butare", "Matyazo", "Tumba")));
                huye.put("Ngoma", Map.of(
                                "Gishamvu", Arrays.asList("Cyarwa", "Gishamvu", "Ngoma"),
                                "Ngoma", Arrays.asList("Cyahinda", "Ngoma", "Rango")));
                southern.put("Huye", huye);

                // Muhanga
                Map<String, Map<String, List<String>>> muhanga = new HashMap<>();
                muhanga.put("Kabacuzi", Map.of(
                                "Kabacuzi", Arrays.asList("Gatare", "Kabacuzi", "Mushishiro"),
                                "Kayenzi", Arrays.asList("Kabacuzi", "Kayenzi", "Rugendabari")));
                muhanga.put("Muhanga", Map.of(
                                "Cyeza", Arrays.asList("Cyeza", "Muhanga", "Nyamabuye"),
                                "Muhanga", Arrays.asList("Cyeza", "Kabuga", "Muhanga")));
                southern.put("Muhanga", muhanga);

                data.put("Southern Province", southern);

                // WESTERN PROVINCE
                Map<String, Map<String, Map<String, List<String>>>> western = new HashMap<>();

                // Rubavu
                Map<String, Map<String, List<String>>> rubavu = new HashMap<>();
                rubavu.put("Gisenyi", Map.of(
                                "Gisenyi", Arrays.asList("Gisenyi", "Rubavu", "Umuganda"),
                                "Rubavu", Arrays.asList("Gisenyi", "Rubavu", "Rugerero")));
                rubavu.put("Rubavu", Map.of( // Note: Sector name same as District in JS file map, handled correctly by
                                             // hierarchy
                                "Kanama", Arrays.asList("Gisenyi", "Kanama", "Rubavu"),
                                "Nyundo", Arrays.asList("Busogo", "Nyundo", "Rubavu")));
                western.put("Rubavu", rubavu);

                // Rusizi
                Map<String, Map<String, List<String>>> rusizi = new HashMap<>();
                rusizi.put("Kamembe", Map.of(
                                "Gihundwe", Arrays.asList("Gihundwe", "Kamembe", "Nkanka"),
                                "Kamembe", Arrays.asList("Bugarama", "Kamembe", "Nkanka")));
                rusizi.put("Nkanka", Map.of(
                                "Bugarama", Arrays.asList("Bugarama", "Kamembe", "Nkanka"),
                                "Nkanka", Arrays.asList("Bugarama", "Kamembe", "Nyakabuye")));
                western.put("Rusizi", rusizi);

                data.put("Western Province", western);

                // Iteration and Insertion
                for (Map.Entry<String, Map<String, Map<String, Map<String, List<String>>>>> provinceEntry : data
                                .entrySet()) {
                        String provinceName = provinceEntry.getKey();
                        Location province = createLocation(provinceName, LocationType.PROVINCE, null);

                        for (Map.Entry<String, Map<String, Map<String, List<String>>>> districtEntry : provinceEntry
                                        .getValue()
                                        .entrySet()) {
                                String districtName = districtEntry.getKey();
                                Location district = createLocation(districtName, LocationType.DISTRICT, province);

                                for (Map.Entry<String, Map<String, List<String>>> sectorEntry : districtEntry.getValue()
                                                .entrySet()) {
                                        String sectorName = sectorEntry.getKey();
                                        Location sector = createLocation(sectorName, LocationType.SECTOR, district);

                                        for (Map.Entry<String, List<String>> cellEntry : sectorEntry.getValue()
                                                        .entrySet()) {
                                                String cellName = cellEntry.getKey();
                                                Location cell = createLocation(cellName, LocationType.CELL, sector);

                                                for (String villageName : cellEntry.getValue()) {
                                                        createLocation(villageName, LocationType.VILLAGE, cell);
                                                }
                                        }
                                }
                        }
                }
        }

        private int counter = 1;

        private Location createLocation(String name, LocationType type, Location parent) {
                Location location = new Location();
                location.setName(name);
                location.setLocationType(type);
                location.setParent(parent);

                // Generate unique code using sequential counter
                // Format: L + 5 digits (e.g., L00001, L00002)
                // This ensures uniqueness and fits within the 10-character limit
                String code = String.format("L%05d", counter++);
                location.setCode(code);

                return locationRepository.save(location);
        }
}
