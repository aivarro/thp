# Unit Tests Guide

This project includes comprehensive unit tests for both backend and frontend.

## Backend Tests (Java/Spring Boot)

### Test Structure

Tests are located in `backend/src/test/java/com/thp/` and include:

- **AuthServiceTest** - Authentication and login functionality
- **EmployeeServiceTest** - Employee CRUD operations and search
- **EmailGeneratorTest** - Email generation and uniqueness
- **JwtServiceTest** - JWT token generation and validation

### Running Backend Tests

```bash
# Run all tests
cd backend
mvn test

# Run specific test class
mvn test -Dtest=AuthServiceTest

# Run specific test method
mvn test -Dtest=AuthServiceTest#testLoginSuccess

# Generate test coverage report
mvn test jacoco:report
# Report will be at: backend/target/site/jacoco/index.html
```

### Test Dependencies

The backend uses:
- **JUnit 5** - Testing framework
- **Mockito** - Mocking framework for unit tests
- **Spring Boot Test** - Spring test utilities (included with spring-boot-starter-parent)
- **H2 Database** - In-memory database for integration tests (optional)

These are automatically included via Spring Boot parent dependency.

### Test Coverage

Current test coverage areas:

| Class               | Coverage  | Tests |
|-------------------|-----------|-------|
| AuthService       | High      | 4     |
| EmployeeService   | High      | 8     |
| EmailGenerator    | High      | 8     |
| JwtService        | High      | 6     |

## Frontend Tests (Angular)

### Test Structure

Tests are located in `frontend/src/app/` with `.spec.ts` files:

- **auth.service.spec.ts** - AuthService state management and login
- **employee.service.spec.ts** - Employee API calls
- **login.component.spec.ts** - Login component and form validation

### Running Frontend Tests

```bash
# Run all tests
cd frontend
npm test

# Run tests in headless mode (CI/CD)
npm test -- --watch=false --browsers=ChromeHeadless

# Run specific test file
npm test -- --include='**/auth.service.spec.ts'

# Generate coverage report
npm test -- --code-coverage
# Report will be at: frontend/coverage/index.html
```

### Test Dependencies

The frontend uses:
- **Jasmine** - Testing framework
- **Karma** - Test runner
- **Angular Testing Utilities** - TestBed, ComponentFixture, etc.
- **HttpClientTestingModule** - Mock HTTP requests

These are included in `angular.json` and `package.json`.

### Test Coverage

Current test coverage areas:

| File                        | Coverage  | Tests |
|-----------------------------|-----------|-------|
| auth.service.ts             | High      | 10    |
| employee.service.ts         | High      | 9     |
| login.component.ts          | High      | 10    |

## Docker Integration

### Running Tests in Docker

```bash
# Backend tests in Docker
docker-compose run --rm backend mvn test

# Frontend tests in Docker
docker-compose run --rm frontend npm test -- --watch=false --browsers=ChromeHeadless
```

### CI/CD Integration

Both test suites are suitable for CI/CD pipelines:

**Backend CI:**
```yaml
script:
  - cd backend
  - mvn clean test
  - mvn jacoco:report  # Optional: generate coverage
```

**Frontend CI:**
```yaml
script:
  - cd frontend
  - npm ci  # Use ci instead of install in CI
  - npm test -- --watch=false --code-coverage
```

## Test Best Practices

### Backend (Java)

1. **Unit Test Structure**
   - Arrange: Setup test data and mocks
   - Act: Execute the code being tested
   - Assert: Verify the results

2. **Mocking**
   - Use Mockito for dependencies
   - Mock external services (database, authentication)
   - Test business logic in isolation

3. **Naming Convention**
   - Test class: `{ClassName}Test`
   - Test method: `test{MethodName}{Scenario}`
   - Example: `testLoginSuccess`, `testLoginWithInvalidCredentials`

### Frontend (Angular)

1. **Component Testing**
   - Use TestBed for dependency injection
   - Mock services using spyObj
   - Test form validation and user interactions

2. **Service Testing**
   - Use HttpClientTestingModule for HTTP mocks
   - Test both success and error scenarios
   - Verify Observable emissions

3. **Example Pattern**
   ```typescript
   describe('MyService', () => {
     let service: MyService;
     let httpMock: HttpTestingController;

     beforeEach(() => {
       TestBed.configureTestingModule({ /* ... */ });
       service = TestBed.inject(MyService);
       httpMock = TestBed.inject(HttpTestingController);
     });

     afterEach(() => {
       httpMock.verify();  // Ensure no outstanding HTTP requests
     });

     it('should do something', (done) => {
       service.method().subscribe(result => {
         expect(result).toBe(expected);
         done();
       });

       httpMock.expectOne('/api/endpoint').flush(mockData);
     });
   });
   ```

## Adding More Tests

### Adding Backend Tests

1. Create test file: `backend/src/test/java/com/thp/{package}/{ClassName}Test.java`
2. Annotate with `@ExtendWith(MockitoExtension.class)`
3. Use `@Mock` for dependencies
4. Follow Arrange-Act-Assert pattern

Example:
```java
@ExtendWith(MockitoExtension.class)
class MyServiceTest {
    @Mock
    private SomeDependency dependency;

    private MyService service;

    @BeforeEach
    void setUp() {
        service = new MyService(dependency);
    }

    @Test
    void testSomething() {
        // Arrange
        when(dependency.method()).thenReturn(value);

        // Act
        Result result = service.doSomething();

        // Assert
        assertEquals(expected, result);
        verify(dependency).method();
    }
}
```

### Adding Frontend Tests

1. Create test file: `frontend/src/app/{feature}/{FileName}.spec.ts`
2. Use `describe` blocks for test suites
3. Use `it` for individual tests
4. Always clean up with `afterEach`

Example:
```typescript
describe('MyService', () => {
  let service: MyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MyService]
    });
    service = TestBed.inject(MyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should do something', (done) => {
    service.method().subscribe(result => {
      expect(result).toBe(expected);
      done();
    });

    const req = httpMock.expectOne('/api/endpoint');
    req.flush(mockData);
  });
});
```

## Troubleshooting

### Backend Test Issues

**Problem**: Tests fail with "Mock object is not initialized"
- **Solution**: Ensure `@Mock` annotations are used and `@ExtendWith(MockitoExtension.class)` is applied

**Problem**: JwtService test fails with "Invalid key size"
- **Solution**: Use a test secret key that's at least 32 characters for HMAC-SHA256

**Problem**: EmployeeRepository mock not returning values
- **Solution**: Verify mock setup with `when().thenReturn()` before calling the method

### Frontend Test Issues

**Problem**: HttpTestingController not flushing requests
- **Solution**: Call `req.flush(mockData)` after `httpMock.expectOne()`

**Problem**: Component template errors in tests
- **Solution**: Import all required Angular Material modules in test configuration

**Problem**: Tests timeout with async operations
- **Solution**: Use `(done: DoneFn) => {}` callback or `waitForAsync()` utility

## Continuous Integration

Both test suites are ready for CI/CD:

- Runs in Docker containers
- Generates coverage reports
- Suitable for GitHub Actions, GitLab CI, CircleCI, etc.
- No special configuration needed

## Code Coverage Goals

Recommended coverage targets:
- **Backend**: 80%+ for services, 70%+ overall
- **Frontend**: 75%+ for services, 65%+ for components
- **Critical paths**: 90%+ (authentication, authorization)

## Next Steps

1. Run tests locally to ensure they pass
2. Add tests when implementing new features
3. Monitor code coverage reports
4. Integrate tests into CI/CD pipeline
5. Aim for 80%+ coverage on critical business logic
