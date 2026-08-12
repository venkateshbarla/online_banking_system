package com.nexa.bank;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;

import java.io.InputStream;
import java.io.OutputStream;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.Executors;

public class BankingServer {

    private static final int PORT;

    static {
        int port = 8085;
        try {
            String envPort = System.getenv("JAVA_PORT");
            if (envPort != null && !envPort.trim().isEmpty()) {
                port = Integer.parseInt(envPort.trim());
            }
        } catch (Exception e) {
            port = 8085;
        }
        PORT = port;
    }

    // In-memory State
    private static double balance = 184650.50;
    private static double income = 78450.00;
    private static double expenses = 32680.00;
    private static boolean isCardLocked = false;
    private static String lastSecurityCheck = "Today at 6:42 PM";

    private static final List<Map<String, Object>> beneficiaries = new ArrayList<>();
    private static final List<Map<String, Object>> transactions = new ArrayList<>();
    private static final List<Map<String, Object>> loans = new ArrayList<>();

    static {
        // Seed Beneficiaries
        addBeneficiary(1, "Rahul Sharma", "9876543210", "HDFC Bank", "purple", "Friend");
        addBeneficiary(2, "Priya Verma", "8765432109", "ICICI Bank", "pink", "Family");
        addBeneficiary(3, "Arun Kumar", "7654321098", "SBI", "orange", "Colleague");
        addBeneficiary(4, "Sneha Reddy", "6543210987", "Axis Bank", "green", "Work");

        // Seed Transactions
        addTransaction("tx-1", "🛒", "Amazon Shopping", "Shopping", "Today, 10:42 AM", 2499.0, "-₹2,499", "expense", "Completed", "TXN9843211");
        addTransaction("tx-2", "💼", "Salary Credit (Java Backend)", "Income", "Aug 08, 2026", 45000.0, "+₹45,000", "income", "Completed", "SAL8820192");
        addTransaction("tx-3", "🍔", "Swiggy Food Delivery", "Food & Dining", "Aug 06, 2026", 899.0, "-₹899", "expense", "Completed", "SWG4920102");
        addTransaction("tx-4", "🎬", "Netflix Subscription", "Entertainment", "Aug 05, 2026", 649.0, "-₹649", "expense", "Completed", "NFLX392019");
        addTransaction("tx-5", "💸", "UPI Transfer to Rahul", "Transfer", "Aug 03, 2026", 3000.0, "-₹3,000", "expense", "Completed", "UPI3928104");

        // Seed Loans
        addLoan("LN-101", "Personal Express Loan", 300000.0, "10.5% p.a.", "36 Months", "₹9,750 / mo", "Pre-Approved");
        addLoan("LN-102", "Home Renovation Loan", 500000.0, "8.9% p.a.", "60 Months", "₹10,350 / mo", "Eligible");
    }

    private static void addBeneficiary(int id, String name, String account, String bank, String color, String category) {
        Map<String, Object> b = new LinkedHashMap<>();
        b.put("id", id);
        b.put("name", name);
        b.put("account", account);
        b.put("bank", bank);
        b.put("color", color);
        b.put("category", category);
        beneficiaries.add(b);
    }

    private static void addTransaction(String id, String icon, String title, String category, String date, double amount, String formattedAmount, String type, String status, String reference) {
        Map<String, Object> t = new LinkedHashMap<>();
        t.put("id", id);
        t.put("icon", icon);
        t.put("title", title);
        t.put("category", category);
        t.put("date", date);
        t.put("amount", amount);
        t.put("formattedAmount", formattedAmount);
        t.put("type", type);
        t.put("status", status);
        t.put("reference", reference);
        transactions.add(0, t); // latest first
    }

    private static void addLoan(String id, String type, double approvedAmount, String interestRate, String tenure, String emi, String status) {
        Map<String, Object> l = new LinkedHashMap<>();
        l.put("id", id);
        l.put("type", type);
        l.put("approvedAmount", approvedAmount);
        l.put("interestRate", interestRate);
        l.put("tenure", tenure);
        l.put("emi", emi);
        l.put("status", status);
        loans.add(l);
    }

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("0.0.0.0", PORT), 0);

        // API Endpoints
        server.createContext("/api/auth/login", new AuthLoginHandler());
        server.createContext("/api/account", new AccountHandler());
        server.createContext("/api/transactions", new TransactionsHandler());
        server.createContext("/api/transfers", new TransferHandler());
        server.createContext("/api/quick-action", new QuickActionHandler());
        server.createContext("/api/beneficiaries", new BeneficiariesHandler());
        server.createContext("/api/card/toggle-lock", new CardToggleHandler());
        server.createContext("/api/loans", new LoansHandler());
        server.createContext("/api/analytics", new AnalyticsHandler());
        server.createContext("/api/statement/download", new StatementDownloadHandler());
        server.createContext("/api/security/check", new SecurityCheckHandler());

        server.setExecutor(Executors.newFixedThreadPool(10));
        server.start();
        System.out.println("☕ Java Banking Backend Server running on http://0.0.0.0:" + PORT);
    }

    // HTTP Handlers

    static class AccountHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String json = "{" +
                    "\"success\": true," +
                    "\"data\": {" +
                    "\"user\": {" +
                    "\"name\": \"Venkatesh Barla\"," +
                    "\"avatar\": \"V\"," +
                    "\"membership\": \"Premium Member (Java Backend)\"," +
                    "\"accountNumber\": \"5621\"," +
                    "\"fullAccountNumber\": \"NEXA-9876-5432-5621\"," +
                    "\"ifscCode\": \"NEXA0008892\"," +
                    "\"branch\": \"Hitech City, Hyderabad\"" +
                    "}," +
                    "\"balance\": " + String.format(Locale.US, "%.2f", balance) + "," +
                    "\"currency\": \"₹\"," +
                    "\"stats\": {" +
                    "\"income\": " + String.format(Locale.US, "%.2f", income) + "," +
                    "\"expenses\": " + String.format(Locale.US, "%.2f", expenses) +
                    "}," +
                    "\"card\": {" +
                    "\"number\": \"4589 7821 3490 5621\"," +
                    "\"holder\": \"VENKATESH BARLA\"," +
                    "\"expires\": \"08/29\"," +
                    "\"type\": \"VISA Platinum\"," +
                    "\"isLocked\": " + isCardLocked + "," +
                    "\"dailyLimit\": 100000," +
                    "\"onlineTransactionsEnabled\": true" +
                    "}," +
                    "\"security\": {" +
                    "\"lastChecked\": \"" + escapeJson(lastSecurityCheck) + "\"," +
                    "\"status\": \"Protected\"," +
                    "\"twoFactorEnabled\": true," +
                    "\"alertsCount\": 0" +
                    "}" +
                    "}" +
                    "}";

            sendJsonResponse(exchange, 200, json);
        }
    }

    static class TransactionsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String queryStr = exchange.getRequestURI().getQuery();
            String q = getQueryParam(queryStr, "q");

            List<Map<String, Object>> filtered = new ArrayList<>();
            for (Map<String, Object> t : transactions) {
                if (q != null && !q.isEmpty()) {
                    String title = String.valueOf(t.get("title")).toLowerCase();
                    String category = String.valueOf(t.get("category")).toLowerCase();
                    String ref = String.valueOf(t.get("reference")).toLowerCase();
                    String search = q.toLowerCase();
                    if (!title.contains(search) && !category.contains(search) && !ref.contains(search)) {
                        continue;
                    }
                }
                filtered.add(t);
            }

            String json = "{\"success\": true, \"total\": " + filtered.size() + ", \"data\": " + toJsonArray(filtered) + "}";
            sendJsonResponse(exchange, 200, json);
        }
    }

    static class TransferHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, "{\"success\": false, \"message\": \"Method Not Allowed\"}");
                return;
            }

            String body = readRequestBody(exchange);
            Map<String, String> params = parseJsonMap(body);

            String recipient = params.getOrDefault("recipient", "");
            String amountStr = params.getOrDefault("amount", "0");
            String note = params.getOrDefault("note", "Java Quick Transfer");
            String bankName = params.getOrDefault("bankName", "Nexa Direct");

            double amt = 0;
            try {
                amt = Double.parseDouble(amountStr);
            } catch (NumberFormatException e) {
                sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Invalid transfer amount.\"}");
                return;
            }

            if (amt <= 0) {
                sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Amount must be greater than zero.\"}");
                return;
            }

            if (amt > balance) {
                sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Insufficient account balance.\"}");
                return;
            }

            // Deduct balance
            balance -= amt;
            expenses += amt;

            String nowStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("hh:mm a"));
            String refNum = "TXN" + (10000000 + new Random().nextInt(90000000));
            String formattedAmt = "-₹" + String.format(Locale.US, "%,.0f", amt);

            addTransaction("tx-" + (transactions.size() + 1), "↗", "Transfer to " + recipient, "Transfer", "Today, " + nowStr, amt, formattedAmt, "expense", "Completed", refNum);

            String msg = "Java Backend: Successfully transferred ₹" + String.format(Locale.US, "%,.0f", amt) + " to " + recipient;
            String json = "{\"success\": true, \"message\": \"" + escapeJson(msg) + "\"}";

            sendJsonResponse(exchange, 200, json);
        }
    }

    static class QuickActionHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, "{\"success\": false, \"message\": \"Method Not Allowed\"}");
                return;
            }

            String body = readRequestBody(exchange);
            Map<String, String> params = parseJsonMap(body);

            String action = params.getOrDefault("action", "");
            String amountStr = params.getOrDefault("amount", "0");
            String title = params.getOrDefault("title", "Transaction");
            String category = params.getOrDefault("category", "General");

            double amt = 0;
            try {
                amt = Double.parseDouble(amountStr);
            } catch (Exception e) {
                sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Invalid amount.\"}");
                return;
            }

            String nowStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("hh:mm a"));
            String refNum = "NEXA" + (10000000 + new Random().nextInt(90000000));

            if ("add-money".equals(action)) {
                balance += amt;
                income += amt;
                addTransaction("tx-" + (transactions.size() + 1), "＋", title.isEmpty() ? "Added Money to Account" : title, "Deposit", "Today, " + nowStr, amt, "+₹" + String.format(Locale.US, "%,.0f", amt), "income", "Completed", refNum);
                sendJsonResponse(exchange, 200, "{\"success\": true, \"message\": \"₹" + String.format(Locale.US, "%,.0f", amt) + " deposited via Java Backend.\"}");
                return;
            }

            if ("pay-bill".equals(action)) {
                if (amt > balance) {
                    sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Insufficient balance to pay bill.\"}");
                    return;
                }
                balance -= amt;
                expenses += amt;
                addTransaction("tx-" + (transactions.size() + 1), "▣", title.isEmpty() ? "Bill Payment" : title, category, "Today, " + nowStr, amt, "-₹" + String.format(Locale.US, "%,.0f", amt), "expense", "Completed", refNum);
                sendJsonResponse(exchange, 200, "{\"success\": true, \"message\": \"Bill of ₹" + String.format(Locale.US, "%,.0f", amt) + " paid via Java Backend.\"}");
                return;
            }

            if ("receive-money".equals(action)) {
                balance += amt;
                income += amt;
                addTransaction("tx-" + (transactions.size() + 1), "↙", title.isEmpty() ? "Payment Received" : title, "Income", "Today, " + nowStr, amt, "+₹" + String.format(Locale.US, "%,.0f", amt), "income", "Completed", refNum);
                sendJsonResponse(exchange, 200, "{\"success\": true, \"message\": \"Received ₹" + String.format(Locale.US, "%,.0f", amt) + " via Java Backend.\"}");
                return;
            }

            sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Unknown quick action.\"}");
        }
    }

    static class BeneficiariesHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 200, "{\"success\": true, \"data\": " + toJsonArray(beneficiaries) + "}");
                return;
            }

            if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                String body = readRequestBody(exchange);
                Map<String, String> params = parseJsonMap(body);
                String name = params.getOrDefault("name", "");
                String account = params.getOrDefault("account", "");
                String bank = params.getOrDefault("bank", "Nexa Network");

                if (name.isEmpty() || account.isEmpty()) {
                    sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Name and Account are required.\"}");
                    return;
                }

                String[] colors = {"purple", "pink", "orange", "green", "blue"};
                String color = colors[new Random().nextInt(colors.length)];

                addBeneficiary(beneficiaries.size() + 1, name, account, bank, color, "Contact");

                sendJsonResponse(exchange, 200, "{\"success\": true, \"message\": \"Beneficiary " + escapeJson(name) + " saved in Java Service.\", \"data\": " + toJsonArray(beneficiaries) + "}");
                return;
            }

            sendJsonResponse(exchange, 405, "{\"success\": false, \"message\": \"Method Not Allowed\"}");
        }
    }

    static class CardToggleHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            isCardLocked = !isCardLocked;
            String msg = isCardLocked ? "Your Nexa Virtual Card was locked by Java Security Engine." : "Your Nexa Virtual Card is unlocked and active.";
            sendJsonResponse(exchange, 200, "{\"success\": true, \"isLocked\": " + isCardLocked + ", \"message\": \"" + escapeJson(msg) + "\"}");
        }
    }

    static class LoansHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 200, "{\"success\": true, \"data\": " + toJsonArray(loans) + "}");
                return;
            }

            if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                String body = readRequestBody(exchange);
                Map<String, String> params = parseJsonMap(body);

                String loanType = params.getOrDefault("loanType", "Instant Credit Loan");
                String amountStr = params.getOrDefault("amount", "50000");
                String tenureStr = params.getOrDefault("tenureMonths", "24");

                double amt = Double.parseDouble(amountStr);
                int tenure = Integer.parseInt(tenureStr);

                String id = "LN-" + (100 + new Random().nextInt(900));
                String emi = "₹" + String.format(Locale.US, "%,.0f", (amt * 1.1) / tenure) + " / mo";

                addLoan(id, loanType, amt, "9.2% p.a.", tenure + " Months", emi, "Under Review");

                sendJsonResponse(exchange, 200, "{\"success\": true, \"message\": \"Java Credit Service: Loan application registered! Ref ID: " + id + "\", \"data\": " + toJsonArray(loans) + "}");
                return;
            }

            sendJsonResponse(exchange, 405, "{\"success\": false, \"message\": \"Method Not Allowed\"}");
        }
    }

    static class AnalyticsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String json = "{" +
                    "\"success\": true," +
                    "\"totalSpent\": " + (int) expenses + "," +
                    "\"spendingByCategory\": {" +
                    "\"Shopping\": 9420," +
                    "\"Food\": 8450," +
                    "\"Bills\": 6150," +
                    "\"Others\": 8660" +
                    "}," +
                    "\"monthlyComparison\": {" +
                    "\"august\": " + (int) expenses + "," +
                    "\"july\": 29400," +
                    "\"june\": 35100" +
                    "}," +
                    "\"weeklyActivity\": [" +
                    "{\"day\": \"Mon\", \"percent\": \"45%\", \"amount\": \"₹4,200\"}," +
                    "{\"day\": \"Tue\", \"percent\": \"70%\", \"amount\": \"₹6,800\"}," +
                    "{\"day\": \"Wed\", \"percent\": \"90%\", \"amount\": \"₹9,100\"}," +
                    "{\"day\": \"Thu\", \"percent\": \"55%\", \"amount\": \"₹5,400\"}," +
                    "{\"day\": \"Fri\", \"percent\": \"75%\", \"amount\": \"₹7,200\"}," +
                    "{\"day\": \"Sat\", \"percent\": \"35%\", \"amount\": \"₹3,100\"}," +
                    "{\"day\": \"Sun\", \"percent\": \"50%\", \"amount\": \"₹4,800\"}" +
                    "]" +
                    "}";

            sendJsonResponse(exchange, 200, json);
        }
    }

    static class StatementDownloadHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            StringBuilder csv = new StringBuilder("ID,Title,Category,Date,Amount,Type,Status,Reference\n");
            for (Map<String, Object> t : transactions) {
                csv.append("\"").append(t.get("id")).append("\",")
                   .append("\"").append(t.get("title")).append("\",")
                   .append("\"").append(t.get("category")).append("\",")
                   .append("\"").append(t.get("date")).append("\",")
                   .append("\"").append(t.get("formattedAmount")).append("\",")
                   .append("\"").append(t.get("type")).append("\",")
                   .append("\"").append(t.get("status")).append("\",")
                   .append("\"").append(t.get("reference")).append("\"\n");
            }

            byte[] responseBytes = csv.toString().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "text/csv; charset=utf-8");
            exchange.getResponseHeaders().set("Content-Disposition", "attachment; filename=\"Nexa_Java_Statement.csv\"");
            exchange.sendResponseHeaders(200, responseBytes.length);

            OutputStream os = exchange.getResponseBody();
            os.write(responseBytes);
            os.close();
        }
    }

    static class SecurityCheckHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            lastSecurityCheck = "Today at " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("hh:mm a"));
            String msg = "Java 17 Security Diagnostics Passed. System active with OpenJDK cryptographic providers.";

            String json = "{\"success\": true, \"message\": \"" + escapeJson(msg) + "\", \"security\": {\"lastChecked\": \"" + escapeJson(lastSecurityCheck) + "\", \"status\": \"Protected\", \"twoFactorEnabled\": true, \"alertsCount\": 0}}";
            sendJsonResponse(exchange, 200, json);
        }
    }

    static class AuthLoginHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCORSHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, "{\"success\": false, \"message\": \"Method Not Allowed\"}");
                return;
            }

            String body = readRequestBody(exchange);
            Map<String, String> params = parseJsonMap(body);

            String email = params.getOrDefault("email", "").trim();
            String password = params.getOrDefault("password", "").trim();

            if (email.isEmpty() || !email.contains("@")) {
                sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Please enter a valid email address.\"}");
                return;
            }

            if (password.length() < 6) {
                sendJsonResponse(exchange, 400, "{\"success\": false, \"message\": \"Password must be at least 6 characters long.\"}");
                return;
            }

            // Simulate authentication success
            String name = email.contains("venkatesh") ? "Venkatesh Barla" : email.substring(0, email.indexOf("@"));
            name = name.substring(0, 1).toUpperCase() + name.substring(1);

            String json = "{" +
                    "\"success\": true," +
                    "\"message\": \"Authentication successful. Welcome to Nexa Banking.\"," +
                    "\"token\": \"nexa_sec_token_" + UUID.randomUUID().toString() + "\"," +
                    "\"user\": {" +
                    "\"email\": \"" + escapeJson(email) + "\"," +
                    "\"name\": \"" + escapeJson(name) + "\"," +
                    "\"role\": \"Account Holder\"," +
                    "\"lastLogin\": \"Just now\"" +
                    "}" +
                    "}";

            sendJsonResponse(exchange, 200, json);
        }
    }

    // Utility Helpers

    private static void addCORSHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }

    private static void sendJsonResponse(HttpExchange exchange, int statusCode, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(bytes);
        os.close();
    }

    private static String readRequestBody(HttpExchange exchange) throws IOException {
        InputStream is = exchange.getRequestBody();
        Scanner scanner = new Scanner(is, StandardCharsets.UTF_8.name()).useDelimiter("\\A");
        return scanner.hasNext() ? scanner.next() : "";
    }

    private static Map<String, String> parseJsonMap(String json) {
        Map<String, String> map = new HashMap<>();
        if (json == null || json.trim().isEmpty()) return map;

        String clean = json.trim();
        if (clean.startsWith("{")) clean = clean.substring(1);
        if (clean.endsWith("}")) clean = clean.substring(0, clean.length() - 1);

        String[] pairs = clean.split(",");
        for (String pair : pairs) {
            String[] keyValue = pair.split(":", 2);
            if (keyValue.length == 2) {
                String k = keyValue[0].trim().replace("\"", "");
                String v = keyValue[1].trim().replace("\"", "");
                map.put(k, v);
            }
        }
        return map;
    }

    private static String getQueryParam(String queryStr, String key) {
        if (queryStr == null) return null;
        for (String param : queryStr.split("&")) {
            String[] pair = param.split("=");
            if (pair.length == 2 && pair[0].equalsIgnoreCase(key)) {
                return pair[1];
            }
        }
        return null;
    }

    private static String toJsonArray(List<Map<String, Object>> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            Map<String, Object> map = list.get(i);
            sb.append("{");
            int count = 0;
            for (Map.Entry<String, Object> entry : map.entrySet()) {
                sb.append("\"").append(entry.getKey()).append("\":");
                Object val = entry.getValue();
                if (val instanceof Number || val instanceof Boolean) {
                    sb.append(val);
                } else {
                    sb.append("\"").append(escapeJson(String.valueOf(val))).append("\"");
                }
                if (++count < map.size()) sb.append(",");
            }
            sb.append("}");
            if (i < list.size() - 1) sb.append(",");
        }
        sb.append("]");
        return sb.toString();
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r");
    }
}
