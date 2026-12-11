import utils.QueryUtils;
public class QueryUtilsTest {
    public static void main(String[] args) {
        String actual = QueryUtils.queryToMap("password=a%26b%3Dc%2Bz&m=01").get("password");
        if (!"a&b=c+z".equals(actual)) throw new AssertionError("Encoded delimiter lost");
    }
}
