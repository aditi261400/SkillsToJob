import java.sql.Connection;
import java.sql.DriverManager;

public class DBTest {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/JobData";
        String user = "postgres";
        String password = "aditi2614";

        try {
            Connection con = DriverManager.getConnection(url, user, password);
            System.out.println("PostgreSQL Connected Successfully!");
            con.close();
        } catch (Exception e) {
            System.out.println("Connection Failed!");
            e.printStackTrace();
        }
    }
}