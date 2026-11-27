
abstract class Person {

    // Encapsulation
    private String name;
    private int age;

    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }

    // Abstraction
    public abstract void displayRole();
}

// Abstraction using interface
interface GraduationEligible {
    boolean isEligibleForGraduation();
}

// Inheritance
class Student extends Person implements GraduationEligible {

    private String course;
    private double grade;

    public Student(String name, int age, String course, double grade) {
        super(name, age);
        this.course = course;
        this.grade = grade;
    }

    public String getCourse() {
        return course;
    }

    public double getGrade() {
        return grade;
    }

    public void setGrade(double grade) {
        if (grade >= 0 && grade <= 100) {
            this.grade = grade;
        }
    }

    public void promote(double marks) {
        if (marks > 0) {
            grade = Math.min(grade + marks, 100);
        }
    }

    @Override
    public boolean isEligibleForGraduation() {
        return grade >= 50;
    }

    // Polymorphism: Method overriding
    @Override
    public void displayRole() {
        System.out.println("Role: Student");
        System.out.println("Course: " + course);
        System.out.println("Grade: " + grade);
        System.out.println("Graduation Eligible: "
                + isEligibleForGraduation());
    }
}

// Inheritance
class Teacher extends Person {

    private String subject;

    public Teacher(String name, int age, String subject) {
        super(name, age);
        this.subject = subject;
    }

    // Polymorphism: Method overriding
    @Override
    public void displayRole() {
        System.out.println("Role: Teacher");
        System.out.println("Subject: " + subject);
    }
}

public class Main {

    // Polymorphism: Parent reference accepts different child objects
    public static void showPersonDetails(Person person) {

        System.out.println("\nName: " + person.getName());
        System.out.println("Age: " + person.getAge());

        person.displayRole();
    }

    public static void main(String[] args) {

        Student student = new Student(
                "Allwin", 22, "Information Technology", 75
        );

        Teacher teacher = new Teacher(
                "Arun", 35, "Java Programming"
        );

        System.out.println("BEFORE PROMOTION");
        showPersonDetails(student);

        student.promote(10);

        System.out.println("\nAFTER PROMOTION");
        showPersonDetails(student);

        System.out.println("\nTEACHER DETAILS");
        showPersonDetails(teacher);
    }
}
