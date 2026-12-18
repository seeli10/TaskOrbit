package com.taskorbit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;

// Database auto-config is switched off so the app starts without PostgreSQL.
// Remove the "exclude" part when the database is connected later.
@SpringBootApplication(exclude = {
        DataSourceAutoConfiguration.class,
        HibernateJpaAutoConfiguration.class
})
public class TaskOrbitApplication {
    public static void main(String[] args) {
        SpringApplication.run(TaskOrbitApplication.class, args);
    }
}
