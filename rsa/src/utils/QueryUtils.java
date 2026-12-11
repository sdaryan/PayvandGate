package utils;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

public class QueryUtils {

    /**
     * Converts a query string into a Map of key-value pairs.
     * @param query the query string
     * @return a map of query parameters
     */
    public static Map<String, String> queryToMap(String query) {
        if (query == null) {
            return null;
        }
        Map<String, String> result = new HashMap<>();
        for (String param : query.split("&")) {
            String[] entry = param.split("=", 2);
            result.put(URLDecoder.decode(entry[0], StandardCharsets.UTF_8),
                    entry.length > 1 ? URLDecoder.decode(entry[1], StandardCharsets.UTF_8) : "");
        }
        return result;
    }
}
